import { pool } from "../../db/index.";
import { AppError } from "../../utils/AppError";
import type { CreateBookingPayload } from "./booking.validation";

const createBookingIntoDB = async (
  payload: CreateBookingPayload,
  userId: number,
) => {
  const { event_id, tickets_booked } = payload;
  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    event_id,
  ]);
  const event = eventResult.rows[0];
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id === userId) {
    throw new AppError(
      403,
      "Organizers cannot book tickets for their own events",
    );
  }

  if (new Date(event.date).getTime() <= Date.now()) {
    throw new AppError(400, "This event has already passed");
  }

  const seatResult = await pool.query(
    `
    UPDATE events
    SET available_seats = available_seats - $1, updated_at = NOW()
    WHERE id = $2 AND available_seats >= $1
    RETURNING price
    `,
    [tickets_booked, event_id],
  );

  if (seatResult.rows.length === 0) {
    throw new AppError(400, "Insufficient available seats for this event");
  }
  const price = seatResult.rows[0].price;

  try {
    const result = await pool.query(
      `
      INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
      VALUES ($1, $2, $3, $4::numeric * $3::int)
      RETURNING *
      `,
      [event_id, userId, tickets_booked, price],
    );
    return result.rows[0];
  } catch (error) {
    await pool.query(
      `
      UPDATE events
      SET available_seats = available_seats + $1, updated_at = NOW()
      WHERE id = $2
      `,
      [tickets_booked, event_id],
    );
    // throw error;
    console.error(error);
    throw new AppError(500, "Failed to create booking. Please try again");
  }
};

const getMyBookingsFromDB = async (userId: number) => {
  const result = await pool.query(
    `
    SELECT
      b.id,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at,
      e.id       AS event_id,
      e.title    AS event_title,
      e.date     AS event_date,
      e.location AS event_location
    FROM bookings b
    JOIN events e ON e.id = b.event_id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC, b.id DESC
    `,
    [userId],
  );

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancelBookingInDB = async (bookingId: number, userId: number) => {
  const bookingResult = await pool.query(
    `SELECT * FROM bookings WHERE id = $1`,
    [bookingId],
  );
  const booking = bookingResult.rows[0];
  if (!booking) {
    throw new AppError(404, "Booking not found");
  }

  if (booking.attendee_id !== userId) {
    throw new AppError(403, "You can only cancel your own bookings");
  }

  if (booking.status === "cancelled") {
    throw new AppError(409, "Booking is already cancelled");
  }

  const eventResult = await pool.query(
    `SELECT date FROM events WHERE id = $1`,
    [booking.event_id],
  );
  const event = eventResult.rows[0];
  if (event && new Date(event.date).getTime() <= Date.now()) {
    throw new AppError(
      400,
      "Booking cannot be cancelled after the event has started",
    );
  }

  const updated = await pool.query(
    `
    UPDATE bookings
    SET status = 'cancelled', updated_at = NOW()
    WHERE id = $1 AND status = 'confirmed'
    RETURNING *
    `,
    [bookingId],
  );
  if (updated.rows.length === 0) {
    throw new AppError(409, "Booking is already cancelled");
  }

  try {
    await pool.query(
      `
      UPDATE events
      SET available_seats = available_seats + $1, updated_at = NOW()
      WHERE id = $2
      `,
      [booking.tickets_booked, booking.event_id],
    );
  } catch (error) {
    await pool.query(`UPDATE bookings SET status = 'confirmed' WHERE id = $1`, [
      bookingId,
    ]);
    // throw error;
    console.error(error);
    throw new AppError(500, "Failed to cancel booking. Please try again");
  }

  return updated.rows[0];
};

export const bookingService = {
  createBookingIntoDB,
  getMyBookingsFromDB,
  cancelBookingInDB,
};
