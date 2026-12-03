import type { PoolClient } from "pg";
import { pool } from "../../db/index.";
import { AppError } from "../../utils/AppError";
import type {
  CreateEventPayload,
  UpdateEventPayload,
} from "./event.validation";
import { UPDATABLE_FIELDS } from "../../types";

const createEventIntoDB = async (
  payload: CreateEventPayload,
  organizerId: number,
) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  // available_seats = total_seats so, $6 is double
  const result = await pool.query(
    `
    INSERT INTO events
      (title, description, category, date, location,
       total_seats, available_seats, price, organizer_id)
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ],
  );

  return result.rows[0];
};

const getAllEventsFromDB = async (search?: string) => {
  if (search && search.trim() !== "") {
    const escaped = search.trim().replace(/[\\%_]/g, "\\$&");
    const result = await pool.query(
      `
      SELECT * FROM events
      WHERE title ILIKE $1 OR description ILIKE $1
      ORDER BY created_at DESC, id DESC
      `,
      [`%${escaped}%`],
    );
    return result.rows;
  } else {
    const result = await pool.query(
      `SELECT * FROM events ORDER BY created_at DESC, id DESC`,
    );
    return result.rows;
  }
};

const getSingleEventFromDB = async (id: number) => {
  const result = await pool.query(
    `
    SELECT
      e.*,
      u.id    AS org_id,
      u.name  AS org_name,
      u.email AS org_email
    FROM events e
    JOIN users u ON u.id = e.organizer_id
    WHERE e.id = $1
    `,
    [id],
  );

  const row = result.rows[0];
  if (!row) {
    throw new AppError(404, "Event not found");
  }

  const { org_id, org_name, org_email, ...event } = row;
  return {
    ...event,
    organizer: { id: org_id, name: org_name, email: org_email },
  };
};

const updateEventInDB = async (
  id: number,
  userId: number,
  payload: UpdateEventPayload,
) => {
  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    id,
  ]);
  const event = eventResult.rows[0];
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id !== userId) {
    throw new AppError(403, "You can only update your own events");
  }

  // dynamic set clauses ["title = $1", "total_seats = $2", "available_seats = $3"]
  const setClauses: string[] = [];
  const values: unknown[] = [];

  for (const field of UPDATABLE_FIELDS) {
    const value = payload[field];
    if (value !== undefined) {
      values.push(value);
      setClauses.push(`${field} = $${values.length}`);
    }
  }

  // if only arrived total_seats
  if (payload.total_seats !== undefined) {
    const soldResult = await pool.query(
      `
      SELECT COALESCE(SUM(tickets_booked), 0) AS sold
      FROM bookings
      WHERE event_id = $1 AND status = 'confirmed'
      `,
      [id],
    );
    const sold = Number(soldResult.rows[0].sold);
    const newAvailable = payload.total_seats - sold;

    if (newAvailable < 0) {
      throw new AppError(
        400,
        "total_seats cannot be lower than the number of tickets already sold",
      );
    }

    values.push(newAvailable);
    setClauses.push(`available_seats = $${values.length}`);
  }

  setClauses.push("updated_at = NOW()");
  values.push(id);

  const result = await pool.query(
    `
    UPDATE events
    SET ${setClauses.join(", ")}
    WHERE id = $${values.length}
    RETURNING *
    `,
    values,
  );

  return result.rows[0];
};

const deleteEventFromDB = async (id: number, userId: number) => {
  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    id,
  ]);
  const event = eventResult.rows[0];
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (event.organizer_id !== userId) {
    throw new AppError(403, "You can only delete your own events");
  }

  const confirmed = await pool.query(
    `
    SELECT COUNT(*) AS count
    FROM bookings
    WHERE event_id = $1 AND status = 'confirmed'
    `,
    [id],
  );
  if (Number(confirmed.rows[0].count) > 0) {
    throw new AppError(
      400,
      "Cannot delete an event that has confirmed bookings",
    );
  }

  await pool.query(`DELETE FROM events WHERE id = $1`, [id]);

  return { message: "Event deleted successfully" };
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventInDB,
  deleteEventFromDB,
};
