"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clampFunnelStage } from "@/lib/funnel";
import { runRankingForSearch } from "@/lib/ranking-service";
import { prisma } from "@/lib/prisma";

export async function createSearchAction(formData: FormData) {
  const search = await prisma.searchQuery.create({
    data: {
      originCode: text(formData, "originCode", "THR_city"),
      originCityFa: text(formData, "originCityFa", "تهران"),
      originAirportCode: text(formData, "originAirportCode", "IKA"),
      destinationCode: text(formData, "destinationCode", "IST_city"),
      destinationCityFa: text(formData, "destinationCityFa", "استانبول"),
      destinationAirportCode: text(formData, "destinationAirportCode", "IST"),
      departureDate: new Date(text(formData, "departureDate", "2026-06-02")),
      adultCount: number(formData, "adultCount", 1),
      childCount: number(formData, "childCount", 0),
      infantCount: number(formData, "infantCount", 0),
      cabinType: text(formData, "cabinType", "ECONOMY")
    }
  });

  revalidatePath("/");
  revalidatePath("/admin");
  redirect(`/admin?searchId=${search.id}`);
}

export async function createTicketAction(formData: FormData) {
  const searchQueryId = text(formData, "searchQueryId");
  const search = await prisma.searchQuery.findUniqueOrThrow({ where: { id: searchQueryId } });
  const funnelStage = clampFunnelStage(formData.get("funnelStage") ?? formData.get("manualRelevance"));

  await prisma.ticketSolution.create({
    data: {
      searchQueryId,
      airlineName: text(formData, "airlineName", "Ava"),
      airlineNameFa: text(formData, "airlineNameFa", ""),
      airlineCode: text(formData, "airlineCode", "AVA"),
      flightNumber: text(formData, "flightNumber", "AVA 100"),
      originAirportCode: search.originAirportCode,
      destinationAirportCode: search.destinationAirportCode,
      departureTime: text(formData, "departureTime", "09:00"),
      arrivalTime: text(formData, "arrivalTime", "11:30"),
      durationMinutes: number(formData, "durationMinutes", 180),
      stops: number(formData, "stops", 0),
      baggageKg: number(formData, "baggageKg", 25),
      fareType: text(formData, "fareType", "SYSTEM"),
      cabinType: search.cabinType,
      seatCount: number(formData, "seatCount", 9),
      price: number(formData, "price", 25000000),
      originalPrice: optionalNumber(formData, "originalPrice"),
      funnelStage,
      manualRelevance: funnelStage,
      smartScore: null
    }
  });

  revalidatePath("/");
  revalidatePath("/admin");
  redirect(`/admin?searchId=${searchQueryId}`);
}

export async function updateTicketAction(formData: FormData) {
  const id = text(formData, "ticketId");
  const searchQueryId = text(formData, "searchQueryId");
  const funnelStage = clampFunnelStage(formData.get("funnelStage") ?? formData.get("manualRelevance"));

  await prisma.ticketSolution.update({
    where: { id },
    data: {
      airlineName: text(formData, "airlineName"),
      airlineCode: text(formData, "airlineCode"),
      flightNumber: text(formData, "flightNumber"),
      departureTime: text(formData, "departureTime"),
      arrivalTime: text(formData, "arrivalTime"),
      durationMinutes: number(formData, "durationMinutes", 180),
      stops: number(formData, "stops", 0),
      baggageKg: number(formData, "baggageKg", 25),
      seatCount: number(formData, "seatCount", 9),
      price: number(formData, "price", 25000000),
      originalPrice: optionalNumber(formData, "originalPrice"),
      funnelStage,
      manualRelevance: funnelStage,
      smartScore: null
    }
  });

  revalidatePath("/");
  revalidatePath("/admin");
  redirect(`/admin?searchId=${searchQueryId}`);
}

export async function deleteTicketAction(formData: FormData) {
  const id = text(formData, "ticketId");
  const searchQueryId = text(formData, "searchQueryId");
  await prisma.ticketSolution.delete({ where: { id } });

  revalidatePath("/");
  revalidatePath("/admin");
  redirect(`/admin?searchId=${searchQueryId}`);
}

export async function runRankingAction(formData: FormData) {
  const searchQueryId = text(formData, "searchQueryId");
  await runRankingForSearch(searchQueryId);

  revalidatePath("/");
  revalidatePath("/admin");
  redirect(`/admin?searchId=${searchQueryId}`);
}

function text(formData: FormData, key: string, fallback = "") {
  const value = formData.get(key);
  if (typeof value !== "string" || value.trim() === "") {
    return fallback;
  }
  return value.trim();
}

function number(formData: FormData, key: string, fallback: number) {
  const value = Number(formData.get(key));
  return Number.isFinite(value) ? value : fallback;
}

function optionalNumber(formData: FormData, key: string) {
  const raw = formData.get(key);
  if (typeof raw !== "string" || raw.trim() === "") {
    return null;
  }
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}
