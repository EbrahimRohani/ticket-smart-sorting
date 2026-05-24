import { PrismaClient } from "@prisma/client";
import { fallbackScores } from "../src/lib/ranking";

const prisma = new PrismaClient();

const baseTickets = [
  {
    airlineName: "Ava",
    airlineNameFa: "آوا",
    airlineCode: "AVA",
    flightNumber: "AVA 624",
    departureTime: "05:30",
    arrivalTime: "07:45",
    durationMinutes: 165,
    stops: 0,
    baggageKg: 25,
    fareType: "CHARTER",
    cabinType: "ECONOMY",
    seatCount: 9,
    price: 20369900,
    funnelStage: 3,
    manualRelevance: 3
  },
  {
    airlineName: "Qeshm Air",
    airlineNameFa: "قشم ایر",
    airlineCode: "QSM",
    flightNumber: "QB 2210",
    departureTime: "08:45",
    arrivalTime: "11:15",
    durationMinutes: 180,
    stops: 0,
    baggageKg: 30,
    fareType: "CHARTER",
    cabinType: "ECONOMY",
    seatCount: 5,
    price: 20529200,
    funnelStage: 7,
    manualRelevance: 7
  },
  {
    airlineName: "Caspian",
    airlineNameFa: "کاسپین",
    airlineCode: "CPN",
    flightNumber: "CPN 6952",
    departureTime: "10:45",
    arrivalTime: "13:15",
    durationMinutes: 180,
    stops: 0,
    baggageKg: 30,
    fareType: "CHARTER",
    cabinType: "ECONOMY",
    seatCount: 9,
    price: 23279900,
    funnelStage: 6,
    manualRelevance: 6
  },
  {
    airlineName: "Caspian",
    airlineNameFa: "کاسپین",
    airlineCode: "CPN",
    flightNumber: "CPN 6930",
    departureTime: "10:45",
    arrivalTime: "13:15",
    durationMinutes: 180,
    stops: 0,
    baggageKg: 25,
    fareType: "CHARTER",
    cabinType: "ECONOMY",
    seatCount: 9,
    price: 23292800,
    funnelStage: 5,
    manualRelevance: 5
  },
  {
    airlineName: "Meraj",
    airlineNameFa: "معراج",
    airlineCode: "MRJ",
    flightNumber: "JI 2802",
    departureTime: "09:00",
    arrivalTime: "11:30",
    durationMinutes: 180,
    stops: 0,
    baggageKg: 25,
    fareType: "SYSTEM",
    cabinType: "ECONOMY",
    seatCount: 9,
    price: 23754400,
    originalPrice: 23997200,
    funnelStage: 4,
    manualRelevance: 4
  },
  {
    airlineName: "Iran Air",
    airlineNameFa: "ایران ایر",
    airlineCode: "IRA",
    flightNumber: "IR 719",
    departureTime: "12:30",
    arrivalTime: "15:00",
    durationMinutes: 180,
    stops: 0,
    baggageKg: 30,
    fareType: "SYSTEM",
    cabinType: "ECONOMY",
    seatCount: 6,
    price: 23893600,
    funnelStage: 7,
    manualRelevance: 7
  },
  {
    airlineName: "Mahan Air",
    airlineNameFa: "ماهان",
    airlineCode: "MAH",
    flightNumber: "W5 112",
    departureTime: "06:20",
    arrivalTime: "08:45",
    durationMinutes: 175,
    stops: 0,
    baggageKg: 30,
    fareType: "SYSTEM",
    cabinType: "ECONOMY",
    seatCount: 7,
    price: 30418000,
    funnelStage: 4,
    manualRelevance: 4
  },
  {
    airlineName: "Pegasus",
    airlineNameFa: "پگاسوس",
    airlineCode: "PGS",
    flightNumber: "PC 517",
    departureTime: "03:20",
    arrivalTime: "06:10",
    durationMinutes: 200,
    stops: 0,
    baggageKg: 20,
    fareType: "SYSTEM",
    cabinType: "ECONOMY",
    seatCount: 4,
    price: 31850000,
    funnelStage: 2,
    manualRelevance: 2
  },
  {
    airlineName: "Turkish Airlines",
    airlineNameFa: "ترکیش",
    airlineCode: "THY",
    flightNumber: "TK 879",
    departureTime: "14:35",
    arrivalTime: "17:15",
    durationMinutes: 190,
    stops: 0,
    baggageKg: 35,
    fareType: "SYSTEM",
    cabinType: "ECONOMY",
    seatCount: 8,
    price: 38990000,
    funnelStage: 7,
    manualRelevance: 7
  },
  {
    airlineName: "AJet",
    airlineNameFa: "ای‌جت",
    airlineCode: "AJT",
    flightNumber: "VF 186",
    departureTime: "04:00",
    arrivalTime: "09:35",
    durationMinutes: 365,
    stops: 1,
    baggageKg: 20,
    fareType: "SYSTEM",
    cabinType: "ECONOMY",
    seatCount: 3,
    price: 19012000,
    funnelStage: 0,
    manualRelevance: 0
  },
  {
    airlineName: "Flydubai",
    airlineNameFa: "فلای‌دبی",
    airlineCode: "FDB",
    flightNumber: "FZ 1928",
    departureTime: "00:50",
    arrivalTime: "11:25",
    durationMinutes: 725,
    stops: 1,
    baggageKg: 20,
    fareType: "SYSTEM",
    cabinType: "ECONOMY",
    seatCount: 6,
    price: 26240000,
    funnelStage: 1,
    manualRelevance: 1
  },
  {
    airlineName: "Qatar Airways",
    airlineNameFa: "قطر ایرویز",
    airlineCode: "QTR",
    flightNumber: "QR 499",
    departureTime: "22:45",
    arrivalTime: "10:55",
    durationMinutes: 790,
    stops: 1,
    baggageKg: 30,
    fareType: "SYSTEM",
    cabinType: "ECONOMY",
    seatCount: 9,
    price: 43250000,
    funnelStage: 3,
    manualRelevance: 3
  }
];

async function main() {
  await prisma.rankingRun.deleteMany();
  await prisma.ticketSolution.deleteMany();
  await prisma.searchQuery.deleteMany();

  const search = await prisma.searchQuery.create({
    data: {
      originCode: "THR_city",
      originCityFa: "تهران",
      originAirportCode: "IKA",
      destinationCode: "IST_city",
      destinationCityFa: "استانبول",
      destinationAirportCode: "IST",
      departureDate: new Date("2026-06-02T00:00:00.000Z"),
      adultCount: 1,
      childCount: 0,
      infantCount: 0,
      cabinType: "ECONOMY"
    }
  });

  const scoreInput = baseTickets.map((ticket, index) => ({
    ...ticket,
    id: String(index),
    funnelStage: ticket.funnelStage,
    smartScore: null
  }));
  const scores = fallbackScores(scoreInput);

  await prisma.ticketSolution.createMany({
    data: baseTickets.map((ticket, index) => ({
      ...ticket,
      searchQueryId: search.id,
      originAirportCode: "IKA",
      destinationAirportCode: "IST",
      smartScore: scores.get(String(index)) ?? null
    }))
  });

  console.log(`Seeded ${baseTickets.length} tickets for ${search.originCityFa}-${search.destinationCityFa}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
