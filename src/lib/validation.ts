import { z } from "zod";

export const ticketSchema = z.object({
  searchQueryId: z.string().min(1),
  airlineName: z.string().min(1),
  airlineNameFa: z.string().optional(),
  airlineCode: z.string().min(2),
  flightNumber: z.string().min(1),
  originAirportCode: z.string().min(2),
  destinationAirportCode: z.string().min(2),
  departureTime: z.string().regex(/^\d{2}:\d{2}$/),
  arrivalTime: z.string().regex(/^\d{2}:\d{2}$/),
  durationMinutes: z.coerce.number().int().min(1),
  stops: z.coerce.number().int().min(0),
  baggageKg: z.coerce.number().int().min(0),
  fareType: z.string().default("SYSTEM"),
  cabinType: z.string().default("ECONOMY"),
  seatCount: z.coerce.number().int().min(0),
  price: z.coerce.number().int().min(0),
  originalPrice: z.coerce.number().int().min(0).optional().nullable(),
  refundable: z.coerce.boolean().default(false),
  charter: z.coerce.boolean().default(false),
  funnelStage: z.coerce.number().int().default(0),
  manualRelevance: z.coerce.number().int().default(0),
  smartScore: z.coerce.number().optional().nullable()
});
