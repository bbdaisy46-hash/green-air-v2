"use strict";

const airports = {
  TPE: ["桃園", "桃園國際機場", "台灣", "台北 臺北 taipei taoyuan"],
  TSA: ["台北松山", "台北松山機場", "台灣", "臺北 taipei songshan"],
  NRT: ["東京成田", "成田國際機場", "日本", "tokyo narita"],
  HND: ["東京羽田", "羽田國際機場", "日本", "tokyo haneda"],
  KIX: ["大阪關西", "關西國際機場", "日本", "osaka kansai"],
  ICN: ["首爾", "仁川國際機場", "韓國", "seoul incheon"],
  HKG: ["香港", "香港國際機場", "港澳", "hong kong"],
  MFM: ["澳門", "澳門國際機場", "港澳", "macau"],
  SIN: ["新加坡", "新加坡樟宜機場", "東南亞", "singapore changi"],
  BKK: ["曼谷", "曼谷蘇凡納布機場", "東南亞", "bangkok"],
  CDG: ["巴黎", "巴黎戴高樂機場", "歐洲", "paris"],
  LAX: ["洛杉磯", "洛杉磯國際機場", "北美洲", "los angeles"],
  SYD: ["雪梨", "雪梨機場", "大洋洲", "悉尼 sydney"]
};
function returnAirports(trip) {
  return [...new Set([trip.out.from, trip.out.to, trip.back?.from, trip.back?.to].filter(Boolean))];
}
const sizes = {
  20: ["登機尺寸", 480],
  24: ["中型尺寸", 680],
  28: ["大型尺寸", 880]
};
function flight(from, to, number, date, time, arrival = date) {
  return { from, to, number, date, time, arrival };
}
function roundTrip(destination, fare, outbound, inbound, origin = "TPE") {
  return {
    destination, fare,
    out: flight(origin, destination, ...outbound),
    back: flight(destination, origin, ...inbound)
  };
}
const itineraries = [
  roundTrip("NRT", 8680, ["206", "2026-12-18", "09:40 – 13:55"], ["207", "2026-12-22", "16:20 – 19:35"]),
  roundTrip("KIX", 8240, ["208", "2026-12-19", "08:20 – 11:55"], ["209", "2026-12-23", "17:15 – 19:25"]),
  roundTrip("ICN", 7920, ["210", "2026-12-18", "10:10 – 13:40"], ["211", "2026-12-21", "15:40 – 17:25"]),
  roundTrip("HKG", 5600, ["310", "2026-12-18", "08:45 – 10:40"], ["311", "2026-12-20", "18:30 – 20:20"]),
  roundTrip("MFM", 5900, ["312", "2026-12-19", "10:00 – 11:55"], ["313", "2026-12-22", "19:40 – 21:25"]),
  roundTrip("SIN", 10820, ["410", "2026-12-19", "09:00 – 13:45"], ["411", "2026-12-24", "14:40 – 19:20"]),
  roundTrip("BKK", 9750, ["412", "2026-12-20", "11:10 – 14:00"], ["413", "2026-12-25", "15:40 – 20:20"]),
  roundTrip("CDG", 31400, ["610", "2026-12-18", "23:30 – 07:20", "2026-12-19"], ["611", "2026-12-26", "11:30 – 07:50", "2026-12-27"]),
  roundTrip("LAX", 28900, ["710", "2026-12-18", "22:30 – 18:10"], ["711", "2026-12-23", "23:30 – 06:20", "2026-12-25"]),
  roundTrip("SYD", 22600, ["810", "2026-12-18", "23:20 – 11:40", "2026-12-19"], ["811", "2026-12-22", "21:10 – 03:40", "2026-12-23"]),
  roundTrip("HND", 9100, ["220", "2026-12-19", "10:00 – 13:55"], ["221", "2026-12-23", "16:05 – 19:00"], "TSA"),
  roundTrip("BKK", 11900, ["510", "2026-12-18", "09:00 – 13:05"], ["511", "2026-12-23", "14:20 – 21:35"], "ICN"),
  roundTrip("SIN", 13800, ["520", "2026-12-18", "10:15 – 16:45"], ["521", "2026-12-23", "11:25 – 19:50"], "NRT")
];
function shiftDate(iso, days) {
  const value = new Date(iso + "T00:00:00Z");
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}
const todayInTaipei = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const lastBookingDate = () => shiftDate(todayInTaipei(), 365);
const bookableDate = (date) => typeof date === "string" && /^\d{4}-(0[1-9]|1[0-2])-\d{2}$/.test(date) &&
  date >= todayInTaipei() && date <= lastBookingDate() && shiftDate(date.slice(0, 7) + "-01", Number(date.slice(-2)) - 1) === date;
function dateFlights(sample, departure, returning) {
  const onDate = (leg, date) => {
    const days = (new Date(leg.arrival) - new Date(leg.date)) / 86400000;
    return { ...leg, date, arrival: shiftDate(date, days) };
  };
  return { ...sample, out: onDate(sample.out, departure), back: sample.back ? onDate(sample.back, returning) : null };
}
const flightCatalog = [...itineraries, ...itineraries.map((trip) => ({
  destination: trip.out.from, fare: trip.fare,
  out: { ...trip.back, date: shiftDate(trip.back.date, -14), arrival: shiftDate(trip.back.arrival, -14) },
  back: trip.out
}))];
const findItinerary = (origin, destination) => flightCatalog.find((trip) => trip.out.from === origin && trip.destination === destination);
const defaultItinerary = itineraries[0];
const tripType = (trip) => trip.back ? "往返" : "單程";
const oneWayFare = (fare) => Math.round((fare * 0.6) / 10) * 10;
const isOpenJaw = (trip) => Boolean(trip.back && (trip.back.from !== trip.out.to || trip.back.to !== trip.out.from));
function selectTrip(trip, oneWay, returnOrigin = trip.back.from, returnDestination = trip.back.to) {
  if (oneWay) return { ...trip, fare: oneWayFare(trip.fare), back: null };
  if (returnOrigin === trip.back.from && returnDestination === trip.back.to) return trip;

  const returnSample = findItinerary(returnDestination, returnOrigin);
  if (!returnSample) return null;
  const back = { ...returnSample.back };
  while (back.date <= trip.out.arrival) {
    back.date = shiftDate(back.date, 7);
    back.arrival = shiftDate(back.arrival, 7);
  }
  return { ...trip, fare: oneWayFare(trip.fare) + oneWayFare(returnSample.fare), back };
}
const clockMinutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
function clockTime(minutes) {
  const time = (minutes % 1440 + 1440) % 1440;
  return String(Math.floor(time / 60)).padStart(2, "0") + ":" + String(time % 60).padStart(2, "0");
}
function scheduleOptions(leg, rate) {
  const [departure, arrival] = leg.time.split(" – ").map(clockMinutes);
  const offsets = departure + 240 < 1440 ? [-240, 240] : [-480, -240];
  const options = [{ flight: leg, rate }];
  offsets.forEach((offset, index) => {
    const arrivalTime = arrival + offset;
    options.push({
      flight: {
        ...leg, number: String(Number(leg.number) + 1000 * (index + 1)),
        time: clockTime(departure + offset) + " – " + clockTime(arrivalTime),
        arrival: shiftDate(leg.arrival, Math.floor(arrivalTime / 1440))
      },
      rate: rate + 400 * (index + 1)
    });
  });
  return options.sort((first, second) => first.flight.time.localeCompare(second.flight.time));
}
function itineraryOptions(trip) {
  const outboundRate = trip.back ? Math.floor(trip.fare / 2) : trip.fare;
  return {
    out: scheduleOptions(trip.out, outboundRate),
    back: trip.back ? scheduleOptions(trip.back, trip.fare - outboundRate) : []
  };
}
function availableReturns(options, outbound) {
  return options.filter(({ flight }) => flight.date > outbound.arrival ||
    (flight.date === outbound.arrival && flight.from === outbound.to && flight.time.slice(0, 5) > outbound.time.slice(-5)));
}
function selectedItinerary(sample, outbound, inbound) {
  if (!outbound || (sample.back && !inbound)) return null;
  return { ...sample, out: outbound.flight, back: inbound?.flight || null, fare: outbound.rate + (inbound?.rate || 0) };
}
function restoreItinerary(sample, outboundNumber, inboundNumber) {
  if (!outboundNumber) return sample;
  const options = itineraryOptions(sample);
  const outbound = options.out.find(({ flight }) => flight.number === outboundNumber);
  if (!outbound) return sample;
  const inbound = availableReturns(options.back, outbound.flight)
    .find(({ flight }) => flight.number === inboundNumber);
  return selectedItinerary(sample, outbound, inbound) || sample;
}
const hold = 2000;
const relocationFee = 250;
const deliveryFee = 180;
const maxRentalQuantity = 9;
const stores = {
  TPE: ["桃園站前門市", "台鐵桃園站前站出口附近"],
  TSA: ["台北松山車站門市", "台鐵松山車站西側出口附近"],
  NRT: ["成田站前門市", "JR 成田站東口附近"],
  HND: ["東京品川門市", "JR 品川站高輪口附近"],
  KIX: ["大阪難波門市", "南海難波站北口附近"],
  ICN: ["仁川雲西站門市", "機場鐵路雲西站出口附近"],
  HKG: ["香港東涌門市", "港鐵東涌站出口附近"],
  SIN: ["新加坡淡濱尼門市", "淡濱尼地鐵站出口附近"],
  BKK: ["曼谷帕亞泰門市", "機場快線帕亞泰站出口附近"]
};
const homeAvailable = (trip) => ["TPE", "TSA"].includes(trip.out.from) && trip.out.date >= shiftDate(todayInTaipei(), 2);
const getPoint = (id) => {
  if (id === "home") return { id, type: "home", name: "宅配到家" };
  const code = id?.replace(/^store-/, "");
  if (!Object.hasOwn(airports, code)) return null;
  if (id !== code) {
    if (!Object.hasOwn(stores, code)) return null;
    const [name, landmark] = stores[code];
    return { id, code, type: "store", name, landmark };
  }
  return { id, code, type: "airport", name: airports[code][1] + "（" + code + "）" };
};
const pointsFor = (codes) => codes.flatMap((code) => [getPoint(code), getPoint("store-" + code)].filter(Boolean));
const pickupPoint = (rental, trip) => getPoint(rental.pickupPoint || trip.out.from);
const returnPoint = (rental) => getPoint(rental.returnPoint || rental.airport);
const quantityOf = (rental) => rental?.quantity || 1;
const returnQuantityOf = (rental) => rental?.returnQuantity || quantityOf(rental);
const hasQuantityChange = (rental) => returnQuantityOf(rental) !== quantityOf(rental);
const holdQuantity = (rental) => Math.max(quantityOf(rental), returnQuantityOf(rental));
const holdFor = (rental) => hold * holdQuantity(rental);
const logistics = (rental) => rental?.pickupPoint === "home" ? deliveryFee : 0;
const outboundReturn = (point, trip) => Boolean(trip.back && point.code !== trip.back.to &&
  (point.code === trip.out.to || point.code === trip.back.from));
const requiresReturnCounter = (rental, trip) => Boolean(trip.back && (exchangeSize(rental, trip) || hasQuantityChange(rental)));
const validReturnPoints = (rental, trip) => pointsFor(returnAirports(trip)).filter((point) => !requiresReturnCounter(rental, trip) || !outboundReturn(point, trip));
const standardPassengers = { adult: 1, child: 0, infant: 0 };
const passengerTypes = { adult: "成人", child: "兒童", infant: "嬰兒" };
const seatCount = (passengers) => passengers.adult + passengers.child;
const passengerCount = (passengers) => seatCount(passengers) + passengers.infant;
const passengerSummary = (passengers) => Object.keys(passengerTypes)
  .filter((type) => passengers[type]).map((type) => passengerTypes[type] + " " + passengers[type] + " 位").join(" · ");
const fareFor = (trip, passengers) => trip.fare * seatCount(passengers);
const normalizeSeats = (seats) => Array.isArray(seats) ? seats.slice() : seats ? [seats] : [];
const resetSeats = () => ({ out: [], back: [] });
const standardRental = (trip) => ({ size: "24", quantity: 1, pickupPoint: trip.out.from, returnPoint: (trip.back || trip.out).to, airport: (trip.back || trip.out).to });
const bookingKey = "green-air-booking-draft:" + appScope;
const app = document.querySelector("#main");
const blockedSeats = new Set(["12A", "12B", "12E", "13C", "13F", "14D", "14E", "15B", "15C", "16A", "16F"]);
const money = (amount) => "NT$" + amount.toLocaleString("en-TW");

const stored = readTab(bookingKey) || {};
const savedTrip = findItinerary(stored.origin || "TPE", stored.destination);
const draftSample = selectTrip(savedTrip || defaultItinerary, stored.oneWay === true, stored.returnOrigin, stored.returnDestination) || defaultItinerary;
const datedDraft = stored.outDate && (!draftSample.back || stored.returnDate) ? dateFlights(draftSample, stored.outDate, stored.returnDate) : draftSample;
const draftTrip = restoreItinerary(datedDraft, stored.outFlight, stored.returnFlight);
const state = {
  trip: draftTrip,
  search: {
    origin: savedTrip?.out.from || "TPE",
    destination: savedTrip?.destination || "",
    returnOrigin: savedTrip && draftTrip.back?.from || "",
    returnDestination: savedTrip && draftTrip.back?.to || "",
    customReturn: isOpenJaw(draftTrip),
    oneWay: !draftTrip.back,
    departure: savedTrip && bookableDate(draftTrip.out.date) ? draftTrip.out.date : "",
    returning: savedTrip && bookableDate(draftTrip.back?.date) ? draftTrip.back.date : "",
    passengers: { ...(stored.passengers || standardPassengers) }
  },
  searchResult: null,
  searchError: "",
  passengers: { ...(stored.passengers || standardPassengers) },
  seats: { out: normalizeSeats(stored.seats?.out), back: normalizeSeats(stored.seats?.back) },
  rental: returnAirports(draftTrip).includes(stored.rental?.airport) ? stored.rental : null,
  orders: [],
  chosen: stored.chosen === true && Boolean(savedTrip),
  requestId: stored.requestId || null,
  leg: "out",
  activePassenger: 0,
  editing: null,
  rentalError: null,
  authFailed: false,
  storageAvailable: true
};
function save() {
  try {
    sessionStorage.setItem(bookingKey, JSON.stringify({
      origin: state.trip.out.from, destination: state.trip.destination, oneWay: !state.trip.back,
      returnOrigin: state.trip.back?.from, returnDestination: state.trip.back?.to,
      outFlight: state.trip.out.number, returnFlight: state.trip.back?.number,
      outDate: state.trip.out.date, returnDate: state.trip.back?.date,
      passengers: state.passengers, seats: state.seats, rental: state.rental,
      chosen: state.chosen, requestId: state.requestId
    }));
  } catch {
    state.storageAvailable = false;
  }
}

const paths = {
  right: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  left: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  case: '<rect x="6" y="7" width="12" height="13" rx="2"/><path d="M9 7V4h6v3M9 11v5m6-5v5M8 20v1m8-1v1"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  minus: '<path d="M6 12h12"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.25m0 3.5h.01"/>',
  shield: '<path d="M12 22s7-3.5 7-10V5l-7-3-7 3v7c0 6.5 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18m-14 5h4"/>',
  qr: '<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/><path d="M8 8h2v2H8zm6 0h2v2h-2zm-6 6h2v2H8zm6 0h2v2h-2z"/>'
};
const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${paths[name]}</svg>`;
const link = (label, href, kind = "quiet") => `<a class="button ${kind}" href="${href}">${label}</a>`;
const button = (label, action, kind = "primary", id = "") => `<button type="button" class="button ${kind}" data-action="${action}" ${id ? `id="${id}"` : ""}>${label}</button>`;
function statusChip(label, tone) {
  const symbol = { confirmed: "check", neutral: "minus", attention: "clock" }[tone];
  return `<span class="status-chip ${tone}">${icon(symbol)}<span>${label}</span></span>`;
}
function addOnStatus(rental) {
  return rental ? statusChip("已加購", "confirmed") : statusChip("未加購", "neutral");
}
function orderRentalStatus(order, list = false) {
  if (order.status === "pending") return statusChip("待補押金預授權", "attention");
  if (order.status === "confirmed") return statusChip(list ? "行李箱已預約" : "已預約", "confirmed");
  return list ? statusChip("機票已開立", "confirmed") : statusChip("未加購", "neutral");
}
const part = (heading, copy) => `<div class="section-heading"><h2>${heading}</h2>${copy ? `<p>${copy}</p>` : ""}</div>`;
const surcharge = (rental, trip = state.trip) => {
  if (!rental) return 0;
  const pickup = pickupPoint(rental, trip);
  return returnPoint(rental).id !== (pickup.type === "home" ? trip.out.from : pickup.id) ? relocationFee * returnQuantityOf(rental) : 0;
};
function exchangeSize(rental, trip) {
  if (!rental || !trip.back || !sizes[rental.returnSize] || rental.returnSize === rental.size) return null;
  return rental.returnSize;
}
function rentalRates(rental, trip) {
  if (!rental) return [];
  const quantity = quantityOf(rental);
  const outboundRate = sizes[rental.size][1] * quantity;
  if (!requiresReturnCounter(rental, trip)) return [[`行李箱租金（${quantity} 件）`, outboundRate]];
  const returning = exchangeSize(rental, trip) || rental.size;
  const returningQuantity = returnQuantityOf(rental);
  return [
    [`去程 ${rental.size} 吋租金（${quantity} 件）`, outboundRate / 2],
    [`回程 ${returning} 吋租金（${returningQuantity} 件）`, sizes[returning][1] * returningQuantity / 2]
  ];
}
const rent = (rental, trip = state.trip) => rentalRates(rental, trip).reduce((amount, [, rate]) => amount + rate, 0);
const rentalCost = (rental, trip = state.trip) => rent(rental, trip) + surcharge(rental, trip) + logistics(rental);
const total = (rental) => fareFor(state.trip, state.passengers) + rentalCost(rental);
function fullDate(iso) {
  const weekday = new Date(iso + "T00:00:00Z").getUTCDay();
  return iso.replaceAll("-", "/") + "（" + "日一二三四五六"[weekday] + "）";
}
const shortDate = (iso) => iso.slice(5).replace("-", "/");
const tripDates = (trip) => trip.back ? shortDate(trip.out.date) + " – " + shortDate(trip.back.arrival) : shortDate(trip.out.date);
const bookedTrip = (order) => order.trip || defaultItinerary;
const airportName = (code) => airports[code][1];
const airportShortName = (code) => airports[code][0];

function route() {
  const [page, id] = locationHash().split("/");
  const order = state.orders.find((item) => item.id === id);
  if (["trip", "success", "supplement"].includes(page)) {
    if (!order || (page === "supplement" && order.status !== "pending")) return { page: "trips" };
    return page === "supplement" && !bookingCloud.user ? { page: "trips" } : { page, order };
  }
  if (["seats", "rental", "payment", "authorize"].includes(page) && !state.chosen) return { page: "flights" };
  return { page: ["flights", "seats", "rental", "payment", "authorize", "trips", "account"].includes(page) ? page : "flights" };
}
function locationHash() {
  return window.location.hash.slice(1);
}
function go(page) {
  if (locationHash() === page) render();
  else window.location.hash = page;
}
function progress(current) {
  const labels = ["查詢", "航班", "座位與加購", "付款"];
  return `<ol class="progress" aria-label="購票進度">${labels.map((label, index) => {
    const step = index + 1;
    const done = step < current;
    return `<li class="${done ? "done" : step === current ? "current" : ""}" ${step === current ? 'aria-current="step"' : ""}><span class="step">${done ? icon("check") : step}</span><span>${label}</span></li>`;
  }).join("")}</ol>`;
}
function title(heading, copy, back = "") {
  return `<div class="page-heading">${back ? link(icon("left") + back[0], back[1], "back") : ""}<h1>${heading}</h1>${copy ? `<p>${copy}</p>` : ""}</div>`;
}
function tripLabel(trip) {
  if (isOpenJaw(trip)) return legLabel(trip.out) + "／" + legLabel(trip.back);
  return airportShortName(trip.out.from) + (trip.back ? "往返" : "前往") + airportShortName(trip.destination);
}
const legLabel = (leg) => airportShortName(leg.from) + " → " + airportShortName(leg.to);
const legCodes = (leg) => leg.from + " → " + leg.to;
function sameTrip(first, second) {
  return legCodes(first.out) === legCodes(second.out) && first.out.date === second.out.date &&
    first.out.number === second.out.number && first.back?.from === second.back?.from &&
    first.back?.to === second.back?.to && first.back?.date === second.back?.date && first.back?.number === second.back?.number;
}
const samePassengers = (first, second) => Object.keys(passengerTypes).every((type) => first[type] === second[type]);
function setDefaultReturn(search) {
  search.returnOrigin = search.destination;
  search.returnDestination = search.destination ? search.origin : "";
  search.customReturn = false;
}
function sampleForSearch(search) {
  const outbound = findItinerary(search.origin, search.destination);
  return outbound ? selectTrip(outbound, search.oneWay, search.returnOrigin, search.returnDestination) : null;
}
function fillSearchDates(search) {
  if (!bookableDate(search.departure)) search.departure = shiftDate(todayInTaipei(), 7);
  if (!search.oneWay && (!bookableDate(search.returning) || search.returning < search.departure)) {
    search.returning = [shiftDate(search.departure, 5), lastBookingDate()].sort()[0];
  }
}
function flightsPage() {
  const { origin, destination, returnOrigin, returnDestination, oneWay, departure, returning, passengers, customReturn } = state.search;
  const dates = departure ? fullDate(departure) + (!oneWay && returning ? " – " + fullDate(returning) : "") : "選擇日期";
  const pickerField = (id, label, copy) => `<div class="field"><span class="field-label" id="${id}-label">${label}</span><button class="search-picker" type="button" data-action="open-picker" id="${id}" aria-haspopup="dialog" aria-labelledby="${id}-label ${id}-value"><span id="${id}-value">${copy}</span>${icon("down")}</button></div>`;
  const airportValue = (code, placeholder) => code ? airportShortName(code) + " <strong>" + code + "</strong>" : placeholder;
  return progress(state.searchResult?.options ? 2 : 1) + title("查詢航班", "選擇機場、日期與旅客，查詢可搭乘的示例航班。") +
    `<form id="flight-search" class="panel flight-search">
      <div class="trip-modes" role="group" aria-label="行程類型">
        <button type="button" data-action="trip-mode" data-value="round" id="trip-round" aria-pressed="${!oneWay}">往返</button>
        <button type="button" data-action="trip-mode" data-value="oneway" id="trip-oneway" aria-pressed="${oneWay}">單程</button>
      </div>
      <div class="flight-airports${oneWay ? "" : " round-trip"}">
        <fieldset class="flight-leg"><legend>去程</legend><div class="search-fields">
          ${pickerField("origin", "去程出發地", airportValue(origin, "選擇出發地"))}
          ${pickerField("destination", "去程目的地", airportValue(destination, "選擇目的地"))}
        </div></fieldset>
        ${oneWay ? "" : `<fieldset class="flight-leg"><legend>回程</legend><div class="search-fields">
          ${pickerField("returnOrigin", "回程出發地", airportValue(returnOrigin, "選擇出發地"))}
          ${pickerField("returnDestination", "回程目的地", airportValue(returnDestination, "選擇目的地"))}
        </div>${customReturn && destination ? `<div class="return-default">${button("沿用去程反向機場", "mirror-return", "quiet")}</div>` : ""}</fieldset>`}
      </div>
      <div class="search-fields search-details">
        ${pickerField("travel-dates", oneWay ? "出發日期" : "出發至回程日期", dates)}
        ${pickerField("passengers", "旅客人數", passengerSummary(passengers))}
      </div>
      ${state.searchError ? `<p class="error" role="alert">${state.searchError}</p>` : ""}
      <div class="search-footer"><p>航班與票價為示例</p>
      <button class="button ${state.searchResult?.options ? "outline" : "primary"}" id="search-submit" type="submit">查詢機票 ${icon("right")}</button></div>
    </form>${flightResults()}`;
}
function flightOptionList(leg, options, selected) {
  const type = leg === "out" ? "去程" : "回程";
  const flight = options[0]?.flight;
  return `<div class="flight-choice-group" id="${leg}-flight-options" tabindex="-1">
    <h3>選擇${type}航班</h3>
    ${flight ? `<p>${legCodes(flight)} · ${fullDate(flight.date)} · 當地時間</p>` : ""}
    <ul class="flight-choice-list">${options.map(({ flight: option, rate }) => {
      const [departure, arrival] = option.time.split(" – ");
      const active = selected?.flight.number === option.number;
      return `<li><button type="button" class="flight-choice" data-action="select-flight" data-leg="${leg}" data-value="${option.number}" id="flight-${leg}-${option.number}" aria-pressed="${active}">
        <span class="option-times"><strong>${departure} <span>→</span> ${arrival}</strong>
        <small>${option.arrival !== option.date ? shortDate(option.arrival) + " 抵達" : "當日抵達"}</small></span>
        <span class="option-number">GA ${option.number}</span>
        <span class="option-rate"><strong>${money(rate)}</strong><small>每位佔座旅客</small></span>
        <span class="option-status">${active ? icon("check") + "已選" : "選擇"}</span>
      </button></li>`;
    }).join("")}</ul>
    ${flight ? "" : "<p>目前的去程抵達時間無可搭配的回程班次，請改選去程或回程日期。</p>"}
  </div>`;
}
function flightResults() {
  const result = state.searchResult;
  if (!result) return "";
  const { sample, trip, options, outbound, inbound } = result;
  const hasSeats = state.seats.out.some(Boolean) || state.seats.back.some(Boolean);
  const changesTrip = trip && !sameTrip(trip, state.trip);
  const changesPassengers = !samePassengers(state.search.passengers, state.passengers);
  const next = sample.back ? (outbound ? "接著選擇回程航班" : "選擇去程後即可查看回程航班") : "請先選擇去程航班";
  return `<section id="flight-results" class="panel search-results" tabindex="-1" aria-labelledby="results-title">
    <div class="result-heading"><div><h2 id="results-title">符合條件的航班</h2><p>${tripLabel(sample)} · ${tripType(sample)} · 示例班次</p></div></div>
    ${flightOptionList("out", options.out, outbound)}
    ${sample.back && outbound ? flightOptionList("back", availableReturns(options.back, outbound.flight), inbound) : ""}
    <div class="result-actions" aria-live="polite">
      ${trip ? `<div class="result-price"><span>機票合計 · ${passengerSummary(state.search.passengers)}</span><strong>${money(fareFor(trip, state.search.passengers))}</strong></div>
        ${(hasSeats || state.rental) && changesTrip ? "<p>更換航班後，請重新選座位與加購。</p>" : hasSeats && changesPassengers ? "<p>更改旅客人數後，請重新選座位。</p>" : ""}
        ${button("確認航班並選座位 " + icon("right"), "choose-route")}` : `<p>${next}</p>`}
    </div>
  </section>`;
}
function searchFlights() {
  const search = state.search;
  const { origin, destination, returnOrigin, returnDestination, departure, returning, oneWay } = search;
  const sample = sampleForSearch(search);
  const validOutbound = findItinerary(origin, destination);
  const missing = !validOutbound ? "destination" : !oneWay && !returnOrigin ? "returnOrigin" :
    !sample || (!oneWay && !returnDestination) ? "returnDestination" :
      !bookableDate(departure) || (!oneWay && (!bookableDate(returning) || returning < departure)) ? "travel-dates" : "";
  if (missing) {
    state.searchError = {
      destination: "請選擇去程目的地。", returnOrigin: "請選擇回程出發地。",
      returnDestination: "請選擇回程目的地。", "travel-dates": "請選擇完整的行程日期。"
    }[missing];
    render(missing);
    return;
  }
  state.searchError = "";
  const dated = dateFlights(sample, departure, returning);
  state.searchResult = { sample: dated, options: itineraryOptions(dated), outbound: null, inbound: null, trip: null };
  trackEvent("flights_searched");
  render("flight-results");
  document.getElementById("flight-results").scrollIntoView({ block: "nearest" });
}
function routeBand(trip = state.trip, canChange = false, passengers = state.passengers) {
  const flight = trip.out;
  return `<section class="route-band" aria-label="示例航線"><div class="route-directions"><div class="route-path">
    <div class="route-point"><strong>${flight.from}</strong><span>${airportShortName(flight.from)}</span></div>
    <span class="route-line" aria-hidden="true"></span>
    <div class="route-point"><strong>${flight.to}</strong><span>${airportShortName(flight.to)}</span></div>
  </div>${isOpenJaw(trip) ? `<p class="route-return">回程 <strong>${legCodes(trip.back)}</strong> <span>${legLabel(trip.back)}</span></p>` : ""}</div>
  <div class="route-meta"><span class="pill">${tripType(trip)}</span><span>${tripDates(trip)} · ${passengerCount(passengers)} 位旅客</span>${canChange ? '<a class="route-change" href="#flights">更換航班</a>' : ""}</div></section>`;
}
function seatPicker() {
  const activeLeg = state.trip[state.leg];
  const assignments = state.seats[state.leg];
  const travelers = seatedTravelers(state.passengers);
  const picked = assignments[state.activePassenger];
  const reserved = seatAvailability.trip === state.trip ? seatAvailability[state.leg] : new Set();
  const cells = [12, 13, 14, 15, 16].map((row) => `<div class="seat-row"><span class="row-number">${row}</span>${["A", "B", "C", "D", "E", "F"].map((col) => {
    const seat = row + col;
    const blocked = blockedSeats.has(seat) || reserved.has(seat);
    const owner = assignments.indexOf(seat);
    const active = owner !== -1;
    const detail = reserved.has(seat) ? " 已有人預訂" : blocked ? " 本班不開放" : active ? "，已分配給" + travelers[owner] : "";
    return `<button type="button" class="seat${active ? " selected" : ""}" data-action="seat" data-value="${seat}" id="seat-${seat}" aria-label="座位 ${seat}${detail}" aria-pressed="${active}" ${blocked ? "disabled" : ""}>${active ? icon("check") : blocked ? "×" : col}</button>`;
  }).join("")}</div>`).join("");
  return `<section class="panel seat-panel" aria-labelledby="seat-heading">
    <div class="section-heading"><h2 id="seat-heading">選擇座位</h2><p>${state.trip.back ? "可分別選擇去程和回程座位。" : "請選擇去程座位。"}</p></div>
    ${seatNotice ? `<p class="seat-notice" role="status">${escapeHtml(seatNotice)}</p>` : ""}
    ${state.trip.back ? `<div class="segments" aria-label="航段">
      <button id="leg-out" type="button" data-action="leg" data-value="out" aria-pressed="${state.leg === "out"}">去程 <span>${state.trip.out.from} → ${state.trip.out.to}</span></button>
      <button id="leg-back" type="button" data-action="leg" data-value="back" aria-pressed="${state.leg === "back"}">回程 <span>${state.trip.back.from} → ${state.trip.back.to}</span></button>
    </div>` : ""}
    <div class="flight-line"><strong>GA ${activeLeg.number}</strong><span>${fullDate(activeLeg.date)} · ${activeLeg.time}${activeLeg.arrival !== activeLeg.date ? " · " + shortDate(activeLeg.arrival) + " 抵達" : ""}</span></div>
    ${travelers.length > 1 ? `<div class="field seat-passenger"><label for="seat-passenger">為哪位旅客選位</label><select id="seat-passenger">${travelers.map((traveler, index) => `<option value="${index}" ${index === state.activePassenger ? "selected" : ""}>${traveler}${assignments[index] ? " · " + assignments[index] : ""}</option>`).join("")}</select></div>` : ""}
    <div class="cabin">
      <div class="cabin-front"><span></span>機艙前方<span></span></div>
      <div class="map-heading" aria-hidden="true"><span></span><span>A</span><span>B</span><span>C</span><span>D</span><span>E</span><span>F</span></div>
      ${cells}
    </div>
    <div class="seat-foot"><div class="legend"><span><i></i>可選</span><span><i></i>已選</span><span><i></i>不可選</span></div><span class="selected-seat" aria-live="polite">${picked ? "已選 " + picked : "尚未選位"}</span></div>
  </section>`;
}
function seatedTravelers(passengers) {
  return ["adult", "child"].flatMap((type) => Array.from({ length: passengers[type] }, (_, index) => passengerTypes[type] + " " + (index + 1)));
}
function seatSummary(seats, leg, passengers) {
  const assignments = normalizeSeats(seats[leg]);
  const travelers = seatedTravelers(passengers);
  if (travelers.length === 1) return assignments[0] || "尚未選位";
  return travelers.map((traveler, index) => traveler + "：" + (assignments[index] || "尚未選位")).join("<br>");
}
function rentalLegTag(leg) {
  return `<span class="rental-leg-tag rental-leg-tag--${leg}">${leg === "out" ? "去程" : "回程"}</span>`;
}
function returnsBeforeInbound(rental, trip) {
  return Boolean(rental.returnPoint && !requiresReturnCounter(rental, trip) && outboundReturn(returnPoint(rental), trip));
}
function rentalSummary(rental, trip = state.trip) {
  if (!rental) return "";
  const returning = exchangeSize(rental, trip);
  const earlyReturn = returnsBeforeInbound(rental, trip);
  const separate = Boolean(trip.back && hasQuantityChange(rental));
  return `<dl class="rental-mini">
    ${separate ? "" : `<div><dt>${trip.back && !earlyReturn ? "去回程共用件數" : "租借件數"}</dt><dd>${quantityOf(rental)} 件</dd></div>`}
    <div><dt>${trip.back ? rentalLegTag("out") + (separate ? " 行李箱" : " 尺寸") : "尺寸"}</dt><dd>${rental.size} 吋${separate ? " · " + quantityOf(rental) + " 件" : ""}</dd></div>
    ${trip.back ? `<div><dt>${rentalLegTag("back")}${earlyReturn ? "" : separate ? " 行李箱" : " 尺寸"}</dt><dd>${earlyReturn ? "搭機前交還" : (returning || rental.size) + " 吋 · " + (separate ? returnQuantityOf(rental) + " 件" : returning ? "換箱" : "沿用")}</dd></div>` : ""}
    <div><dt>取箱</dt><dd>${pickupPoint(rental, trip).name}</dd></div><div><dt>還箱</dt><dd>${returnPoint(rental).name}</dd></div>
    <div><dt>租借費用</dt><dd>${money(rentalCost(rental, trip))}</dd></div></dl>`;
}
function addOn() {
  return `<aside class="addon" aria-labelledby="addon-heading">
    <div class="addon-main">
      <div class="addon-top"><div class="suitcase-art" aria-hidden="true"><i></i><span></span></div>
        <div class="addon-overview"><div class="addon-title"><h2 id="addon-heading">共享行李箱</h2>${addOnStatus(state.rental)}</div>
        <p>${state.trip.back ? "一筆租借可從去程用到回程，回程可調整件數或尺寸。" : "依航線選擇機場或門市取還箱，部分出發地可選宅配到家。"}</p></div></div>
      <div class="addon-actions">${button(state.rental ? "編輯租借" : "選擇行李箱", "edit-rental", "outline")}${state.rental ? button("移除", "remove-rental", "quiet") : ""}</div>
    </div>
    ${rentalSummary(state.rental)}
    <div class="assurance">${icon("shield")}<div><strong>航程碰撞免負責</strong><span>無責碰撞或正常磨損，全額解除押金預授權。</span></div></div>
    <p class="reuse-note">受損箱由 GREEN AIR 送修，修復後重新上架。</p>
  </aside>`;
}
function checkoutBar(text, amount, action) {
  return `<div class="checkout-bar"><div><span>${text}</span><strong>${money(amount)}</strong></div>${action}</div>`;
}
function seatPage() {
  return progress(3) + title("選座位、加購行李", "選擇座位，也可為這趟旅程租用共享行李箱。") + routeBand(state.trip, true) +
    addOn() + seatPicker() +
    checkoutBar("目前合計", total(state.rental), link("繼續付款 " + icon("right"), "#payment", "primary"));
}
function pickupInstructions(point) {
  if (point.type === "home") return "宅配至指定地址。收到後，請清點件數並檢查箱況。";
  return (point.type === "airport" ? "到出發大廳報到櫃台旁的租借櫃位" : "到門市服務櫃台") + "出示取箱 QR Code，領取時請清點件數並檢查箱況。";
}
function returnCounterInstructions(rental, trip) {
  const returningSize = exchangeSize(rental, trip);
  const quantity = quantityOf(rental);
  const returningQuantity = returnQuantityOf(rental);
  if (returningSize) return `交回 ${quantity} 件 ${rental.size} 吋，領取 ${returningQuantity} 件 ${returningSize} 吋。`;
  const difference = returningQuantity - quantity;
  return difference > 0 ? `加領 ${difference} 件 ${rental.size} 吋，回程共 ${returningQuantity} 件。` :
    `交還 ${-difference} 件 ${rental.size} 吋，保留 ${returningQuantity} 件供回程使用。`;
}
function rentalStops(rental, trip = state.trip) {
  const pickup = pickupPoint(rental, trip);
  const dropoff = returnPoint(rental);
  const returning = exchangeSize(rental, trip);
  const hasAdjustment = requiresReturnCounter(rental, trip);
  const beforeReturn = returnsBeforeInbound(rental, trip);
  const arrival = trip.back || trip.out;
  const returnDate = beforeReturn ? trip.back.date : arrival.arrival;
  const returnTiming = beforeReturn ? (dropoff.code === trip.back.from ? "回程報到前還箱" : "離開去程抵達城市前還箱") : "還箱期限";
  const returnLocation = dropoff.type === "store" ? "到門市服務櫃台" :
    !beforeReturn && dropoff.code === arrival.to ? "領出託運行李後，到行李轉盤旁的還箱點" : "到出發大廳報到櫃台旁的租借櫃位";
  return `<div class="airport-stops" aria-label="取箱與還箱流程"><div><span>${pickup.type === "home" ? "預計送達" : "取箱"} · ${fullDate(pickup.type === "home" ? shiftDate(trip.out.date, -2) : trip.out.date)}</span>
    <strong>${pickup.name} · ${quantityOf(rental)} 件</strong>${pickup.landmark ? `<small>${pickup.landmark}（示例）</small>` : ""}
    ${pickup.type === "home" && rental.deliveryAddress ? `<small class="delivery-address">${escapeHtml(rental.deliveryAddress)}</small>` : ""}
    <small>${pickupInstructions(pickup)}</small></div>
    ${hasAdjustment ? `<div class="exchange-stop"><span>${returning ? "回程換箱" : "回程調整件數"} · ${fullDate(trip.back.date)}</span><strong>${trip.back.from} <small>${airportName(trip.back.from)}</small></strong>
      <small>回程報到前到租借櫃位，出示同一張租借 QR Code。 ${returnCounterInstructions(rental, trip)}</small></div>` : ""}
    <div><span>${returnTiming} · ${fullDate(returnDate)}</span><strong>${dropoff.name} · ${returnQuantityOf(rental)} 件</strong>
      ${dropoff.landmark ? `<small>${dropoff.landmark}（示例）</small>` : ""}
      <small>${returnLocation}，出示同一張 QR Code 或預約編號，交由人員清點件數與檢查箱況。正常耗損全額解除押金預授權。</small></div></div>`;
}
function pointOptions(points, selected) {
  return points.map((point) => `<option value="${point.id}" ${point.id === selected ? "selected" : ""}>${point.name}</option>`).join("");
}
function rentalLocations(draft) {
  const trip = state.trip;
  const pickup = pickupPoint(draft, trip);
  const dropoff = returnPoint(draft);
  const pickups = pointsFor([trip.out.from]);
  if (homeAvailable(trip) || pickup.type === "home") pickups.push(getPoint("home"));
  const returns = pointsFor(returnAirports(trip));
  const conflict = !validReturnPoints(draft, trip).some((point) => point.id === dropoff.id);
  const errorFor = (field) => state.rentalError?.field === field ? state.rentalError.message : "";
  const feedback = (field) => errorFor(field) ? `<p class="error rental-field-error" id="error-${field}" role="alert">${errorFor(field)}</p>` : "";
  return `<fieldset class="rental-locations"><legend>取箱與還箱</legend><p class="location-note">門市、櫃位與費用為示例。</p>
    <div class="field"><label for="pickup-point">取箱方式與地點</label><select id="pickup-point" ${errorFor("pickup-point") ? 'aria-invalid="true" aria-describedby="error-pickup-point"' : ""}>${pointOptions(pickups, pickup.id)}</select>
      <small>${homeAvailable(trip) ? `宅配物流費每筆 ${money(deliveryFee)}，預計出發前兩天送達。` : "宅配示例限桃園或松山出發，須至少在出發前兩天預約。"}</small>${feedback("pickup-point")}</div>
    ${pickup.type === "home" ? `<div class="field"><label for="delivery-address">宅配送達地址</label>
      <input id="delivery-address" type="text" required maxlength="200" autocomplete="off" aria-describedby="delivery-hint${errorFor("delivery-address") ? " error-delivery-address" : ""}" ${errorFor("delivery-address") ? 'aria-invalid="true"' : ""} value="${escapeHtml(draft.deliveryAddress || "")}" placeholder="縣市、區、街道門牌與樓層">
      <small id="delivery-hint">請填測試地址。此服務為原型，僅記錄宅配預約。</small>${feedback("delivery-address")}</div>` : ""}
    <div class="field"><label for="return-airport">還箱地點</label><select id="return-airport" aria-describedby="return-hint${errorFor("return-airport") ? " error-return-airport" : ""}" ${conflict ? 'aria-invalid="true"' : ""}>
      <optgroup label="機場還箱">${pointOptions(returns.filter((point) => point.type === "airport"), dropoff.id)}</optgroup>
      <optgroup label="門市還箱">${pointOptions(returns.filter((point) => point.type === "store"), dropoff.id)}</optgroup>
    </select><small id="return-hint">${conflict ? "請選擇回程航班後可抵達的還箱據點，或沿用去程的件數與尺寸。" :
      `異地還箱按最終交還的件數計，每件 ${money(relocationFee)}。宅配取箱以出發機場作為調度基準。`}</small>${feedback("return-airport")}</div>
    ${rentalStops(draft)}
  </fieldset>`;
}
function showRentalError(field, message) {
  state.rentalError = { field, message };
  render(field);
  document.getElementById(field).scrollIntoView({ block: "center" });
}
function rentalPage() {
  if (!state.editing) state.editing = { ...(state.rental || standardRental(state.trip)) };
  const draft = state.editing;
  const trip = state.trip;
  const returning = exchangeSize(draft, trip);
  const earlyReturn = returnsBeforeInbound(draft, trip);
  const quantity = quantityOf(draft);
  const separate = hasQuantityChange(draft);
  const shared = Boolean(trip.back && !earlyReturn && !separate);
  const legHeading = (leg, label = "行李箱尺寸") => `${rentalLegTag(leg)} <span>${label}</span> <small>${legLabel(trip[leg])}</small>`;
  return progress(3) + title("選擇共享行李箱", trip.back ? "一筆租借可從去程用到回程。" : "選好件數與尺寸，再安排取箱與還箱。", ["返回選座位", "#seats"]) +
    `<div class="details-layout">
      <section class="panel form-panel">
        <div class="rental-quantity"><div><strong id="quantity-label">${separate ? "去程件數" : "租借件數"}</strong>${shared ? '<small id="quantity-hint">回程預設沿用這個件數。</small>' : ""}</div>
          <div class="stepper" role="group" aria-labelledby="quantity-label"${shared ? ' aria-describedby="quantity-hint"' : ""}>
            <button type="button" data-action="rental-quantity" data-value="-1" id="rental-less" aria-label="減少行李箱件數" ${quantity <= 1 ? "disabled" : ""}>−</button>
            <output aria-live="polite" aria-label="行李箱件數">${quantity}</output>
            <button type="button" data-action="rental-quantity" data-value="1" id="rental-more" aria-label="增加行李箱件數" ${quantity >= maxRentalQuantity ? "disabled" : ""}>+</button>
          </div></div>
        <fieldset class="rental-leg"><legend class="rental-leg-heading">${trip.back ? legHeading("out") : "行李箱尺寸"}</legend>
        <div class="size-grid">${Object.entries(sizes).map(([size, [label, price]]) => `
          <label class="choice"><input type="radio" name="size" id="size-${size}" value="${size}" ${size === draft.size ? "checked" : ""}><span class="choice-content">${icon("case")}<span class="choice-mark">${icon("check")}</span><strong>${size} 吋</strong><small>${label}</small><b>${money(price)}<small>／件</small></b></span></label>`).join("")}</div>
        ${trip.back ? '<p class="rental-leg-hint">上方為全程沿用同尺寸的每件租金。</p>' : ""}</fieldset>
        ${trip.back ? `<fieldset class="rental-leg"><legend class="rental-leg-heading" id="return-size-heading">${legHeading("back", earlyReturn ? "搭機前還箱" : "行李箱設定")}</legend>
          ${earlyReturn ? '<p class="rental-leg-hint">如需帶上回程，請調整還箱地點。</p>' :
          `<div class="return-rental-fields"><div class="field"><label for="return-size">回程尺寸</label><select id="return-size">
            <option value="">沿用去程尺寸（${draft.size} 吋）</option>
            ${Object.entries(sizes).filter(([size]) => size !== draft.size).map(([size, [label]]) => `<option value="${size}" ${size === returning ? "selected" : ""}>換成 ${size} 吋 · ${label}</option>`).join("")}
          </select></div>
          <div class="field"><label for="return-quantity">回程件數</label><select id="return-quantity">
            <option value="">沿用去程件數（${quantity} 件）</option>
            ${Array.from({ length: maxRentalQuantity }, (_, index) => index + 1).filter((count) => count !== quantity)
              .map((count) => `<option value="${count}" ${count === returnQuantityOf(draft) ? "selected" : ""}>${count} 件</option>`).join("")}
          </select></div></div><p class="rental-leg-hint">可在回程出發機場加領、交還或換尺寸。</p>`}</fieldset>` : ""}
        ${rentalLocations(draft)}
      </section>
      <aside class="panel summary">${part("租借費用", requiresReturnCounter(draft, trip) ? "兩段分別計價。各段每件租金為該尺寸全程租金的一半。" : "以下為整趟旅程的示例金額。")}${charges(draft, false)}
        <div class="assurance">${icon("shield")}<div><strong>航程碰撞免負責</strong><span>無責碰撞與正常磨損，全額解除押金預授權。</span></div></div>
      </aside>
    </div>` + checkoutBar("租借費用", rentalCost(draft), button("確認加購 " + icon("right"), "apply-rental"));
}
function charges(rental, withFlight) {
  const fare = fareFor(state.trip, state.passengers);
  const rows = [
    ...(withFlight ? [[tripType(state.trip) + "機票", fare]] : []),
    ...rentalRates(rental, state.trip),
    ...(surcharge(rental) ? [["異地調度費", surcharge(rental)]] : []),
    ...(logistics(rental) ? [["宅配物流費", logistics(rental)]] : [])
  ];
  const sum = (withFlight ? fare : 0) + rentalCost(rental);
  return `<dl class="amounts">${rows.map(([label, amount]) => `<div><dt>${label}</dt><dd>${money(amount)}</dd></div>`).join("")}<div class="total"><dt>${withFlight ? "本次扣款" : "租借費用小計"}</dt><dd>${money(sum)}</dd></div></dl>
  ${rental ? `<div class="hold">${icon("card")}<span>押金預授權，不會扣款<small>${money(hold)} × ${holdQuantity(rental)} 件${hasQuantityChange(rental) ? "（以較多的航段計）" : ""}</small></span><strong>${money(holdFor(rental))}</strong></div>` : ""}`;
}
function paymentPage() {
  const rentalStatus = state.rental ? "已加購" : "未加購";
  return progress(4) + title("付款確認", "核對機票、租借費用與押金預授權。", ["返回座位與加購", "#seats"]) + routeBand() +
    `<div class="details-layout"><section class="panel summary">${part("費用明細", "此為測試結帳，金額僅供操作示例。")}${charges(state.rental, true)}</section>
    <aside class="panel summary">${part("行程與加購", "")}
    <dl class="rental-mini purchase-status"><div><dt>共享行李箱</dt><dd>${addOnStatus(state.rental)}</dd></div></dl>
    <dl class="rental-mini"><div><dt>旅客</dt><dd>${passengerSummary(state.passengers)}</dd></div><div><dt>去程座位</dt><dd>${seatSummary(state.seats, "out", state.passengers)}</dd></div>${state.trip.back ? `<div><dt>回程座位</dt><dd>${seatSummary(state.seats, "back", state.passengers)}</dd></div>` : ""}</dl>
    ${state.rental ? rentalSummary(state.rental) + rentalStops(state.rental) : ""}</aside></div>` +
    checkoutBar("本次扣款 · 行李箱" + rentalStatus, total(state.rental), state.rental ? button("前往模擬預授權 " + icon("right"), "start-auth") : button("模擬支付機票", "ticket-only"));
}
function authPage(order = null) {
  const pending = Boolean(order);
  const back = pending ? ["返回訂單", "#trip/" + order.id] : ["返回付款確認", "#payment"];
  return (pending ? "" : progress(4)) + title("押金預授權", "模擬信用卡預留額度。", back) +
    `<section class="panel narrow auth-panel"><div class="feature-icon">${icon("card")}</div>
      ${part("押金預授權，不會扣款", "模擬畫面 · 可直接選擇測試結果")}
      <strong class="auth-amount">${money(holdFor(order?.rental || state.rental))}</strong>
      <p>無責碰撞或正常磨損，還箱後全額解除預授權。</p>
      ${state.authFailed ? `<div class="error auth-error" role="alert">${icon("alert")}<strong>預授權未成功</strong><span>${pending ? "機票訂單仍可在我的行程查看。請重新嘗試。" : "可重試，或先支付機票 " + money(fareFor(state.trip, state.passengers)) + "，再到我的行程補做。"}</span></div>` : ""}
      ${pending ? `<p>補做成功後，將模擬支付本次租借費用 <strong>${money(rentalCost(order.rental, bookedTrip(order)))}</strong>。</p>` : ""}
      <div class="action-stack">
        ${button(state.authFailed ? "重試並模擬成功" : "模擬預授權成功", "auth-success")}
        ${!state.authFailed ? button("模擬預授權失敗", "auth-fail", "outline") : ""}
        ${state.authFailed && !pending ? button("先完成機票付款", "ticket-pending", "outline") : ""}
      </div>
    </section>`;
}
function pickupQr(order) {
  const point = pickupPoint(order.rental, bookedTrip(order));
  return `<section class="panel qr-panel" aria-labelledby="qr-heading">
    <div class="feature-icon">${icon("qr")}</div><h2 id="qr-heading">${point.type === "home" ? "還箱 QR Code" : "取箱 QR Code"}</h2>
    <p>${point.type === "home" ? "回程調整或還箱時，請出示此 QR Code。" : `在${point.name}出示。回程調整與還箱時沿用同一張 QR Code。`}</p>
    <canvas id="pickup-qr" data-code="${order.id}" role="img" aria-label="租借 QR Code，預約編號 ${order.id}"></canvas>
    <div class="code-label"><span>租借預約編號</span><strong id="rental-id">${order.id}</strong></div>
  </section>`;
}
function orderInfo(order) {
  const trip = bookedTrip(order);
  const passengers = order.passengers || standardPassengers;
  return `<section class="panel summary order-info">${part("訂單資訊", "")}
    <dl class="rental-mini">
      <div><dt>機票訂位編號</dt><dd>${order.ticket}</dd></div>
      <div><dt>模擬機票</dt><dd>已開立</dd></div>
      <div><dt>旅客</dt><dd>${passengerSummary(passengers)}</dd></div>
      <div><dt>去程出發</dt><dd>${legCodes(trip.out)}<br>GA ${trip.out.number} · ${fullDate(trip.out.date)}</dd></div>
      ${trip.back ? `<div><dt>回程抵達</dt><dd>${legCodes(trip.back)}<br>GA ${trip.back.number} · ${fullDate(trip.back.arrival)}</dd></div>` : `<div><dt>去程抵達</dt><dd>${fullDate(trip.out.arrival)}</dd></div>`}
      <div><dt>共享行李箱</dt><dd>${orderRentalStatus(order)}</dd></div>
      ${order.status === "confirmed" ? `<div><dt>押金預授權</dt><dd>已完成 · ${money(holdFor(order.rental))}</dd></div>` : ""}
      <div><dt>去程座位</dt><dd>${seatSummary(order.seats, "out", passengers)}</dd></div>
      ${trip.back ? `<div><dt>回程座位</dt><dd>${seatSummary(order.seats, "back", passengers)}</dd></div>` : ""}
    </dl>
    ${order.rental ? `<div class="order-rental">${rentalSummary(order.rental, trip)}
      ${surcharge(order.rental, trip) || logistics(order.rental) ? `<dl class="rental-mini">
        ${surcharge(order.rental, trip) ? `<div><dt>異地調度費</dt><dd>${money(surcharge(order.rental, trip))}</dd></div>` : ""}
        ${logistics(order.rental) ? `<div><dt>宅配物流費</dt><dd>${money(logistics(order.rental))}</dd></div>` : ""}
      </dl>` : ""}
      ${rentalStops(order.rental, trip)}</div>` : ""}
    ${order.status === "pending" ? `<p class="small-note">補做成功後確認租借與費用。</p><a class="button primary" data-action="start-supplement" href="#supplement/${order.id}">補做押金預授權</a>` : ""}
  </section>`;
}
function successPage(order) {
  const trip = bookedTrip(order);
  const detail = order.status === "confirmed" ? "機票已開立，行李箱也已預約。請依訂單上的時間與地點取還箱。" :
    order.status === "pending" ? "機票已開立。行李箱仍待補做押金預授權。" : "機票已開立，可在我的行程查看。";
  return title("購票成功", detail + " 本訂單為測試紀錄。") + routeBand(trip, false, order.passengers || standardPassengers) + `<div class="details-layout result-layout">${order.status === "confirmed" ? pickupQr(order) : ""}${orderInfo(order)}</div>
    <div class="standalone-actions">${link("前往我的行程 " + icon("right"), "#trips", "primary")}</div>`;
}
function tripsPage() {
  const landing = orderLanding();
  const heading = title("我的行程", "查看機票及共享行李箱的模擬訂單。");
  if (landing) return heading + `<section class="panel narrow empty">${landing}</section>`;
  const status = `<div class="orders-sync"><p role="status">${liveOrders ? "即時更新已連線" : orderLoadState === "error" ? "無法連線，顯示上次載入的訂單" : "雲端訂單"}</p>${button("重新整理", "refresh-orders", "outline")}</div>`;
  return heading + status + (state.orders.length ? `<div class="trip-list">${state.orders.map((order) => {
    const trip = bookedTrip(order);
    return `<a class="trip-row" href="#trip/${order.id}"><div class="trip-route"><strong>${trip.out.from} <span>${trip.back && !isOpenJaw(trip) ? "↔" : "→"}</span> ${trip.destination}</strong><span>${tripLabel(trip)} · ${tripDates(trip)}</span></div>
    <div class="trip-status">${orderRentalStatus(order, true)}<span>${order.ticket}</span></div>${icon("right")}</a>`;
  }).join("")}</div>` :
    `<section class="panel narrow empty"><div class="feature-icon">${icon("case")}</div>${part("目前沒有訂單", "完成一次示例購票後，訂單將出現在這裡。")}${link("返回購票", "#flights", "primary")}</section>`);
}
function tripPage(order) {
  const trip = bookedTrip(order);
  return title("行程詳情", tripLabel(trip) + " · " + tripDates(trip), ["返回我的行程", "#trips"]) +
    `<div class="details-layout result-layout">${orderInfo(order)}${order.status === "confirmed" ? pickupQr(order) : ""}</div>`;
}
function render(focusId) {
  const view = route();
  const pages = {
    flights: flightsPage, seats: seatPage, rental: rentalPage, payment: paymentPage, authorize: authPage,
    success: successPage, trips: tripsPage, trip: tripPage, supplement: authPage, account: accountPage
  };
  app.innerHTML = pages[view.page](view.order);
  if (["payment", "authorize", "supplement"].includes(view.page)) {
    const pendingReceipt = state.requestId && view.page !== "supplement" ? "前次寫入尚未確認。重送時會先查詢同一筆結帳。" : "";
    const feedback = bookingNotice || (bookingBusy ? "正在將模擬訂單寫入 Supabase…" : pendingReceipt);
    if (feedback) {
      app.querySelector(".page-heading").insertAdjacentHTML("afterend", `<p id="booking-feedback" class="${bookingNotice ? "error" : "sync-message"}" role="${bookingNotice ? "alert" : "status"}" tabindex="-1">${escapeHtml(feedback)}</p>`);
    }
    if (bookingBusy) app.querySelectorAll('[data-action="auth-success"], [data-action="auth-fail"], [data-action="ticket-pending"], [data-action="ticket-only"]')
      .forEach((item) => { item.disabled = true; });
  }
  if (!state.storageAvailable) {
    app.insertAdjacentHTML("afterbegin", '<p class="error" role="status">瀏覽器無法保存購票草稿，重新整理前請先完成操作。</p>');
  }
  const canvas = document.querySelector("#pickup-qr");
  if (canvas) window.greenAirQr(canvas, canvas.dataset.code);
  const tripLink = document.querySelector(".trip-link");
  if (["trips", "trip", "supplement"].includes(view.page)) tripLink.setAttribute("aria-current", "page");
  else tripLink.removeAttribute("aria-current");
  updateAccountLink();
  if (focusId) document.getElementById(focusId)?.focus({ preventScroll: true });
}
document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;
  const current = route();
  if (action.startsWith("account-")) { handleAccountAction(action, target); return; }
  if (action === "refresh-orders") { void refreshOrders(); return; }
  if (bookingBusy) return;
  switch (action) {
    case "trip-mode":
      state.search.oneWay = target.dataset.value === "oneway";
      if (!state.search.oneWay) {
        if (!state.search.customReturn) setDefaultReturn(state.search);
        if (state.search.destination) fillSearchDates(state.search);
      }
      state.searchResult = null;
      state.searchError = "";
      render(target.id);
      break;
    case "mirror-return":
      setDefaultReturn(state.search);
      state.searchResult = null;
      state.searchError = "";
      render("returnOrigin");
      break;
    case "select-flight": {
      const result = state.searchResult;
      if (!result?.options) return;
      const leg = target.dataset.leg;
      const choices = leg === "out" ? result.options.out :
        result.outbound ? availableReturns(result.options.back, result.outbound.flight) : [];
      const selected = choices.find(({ flight }) => flight.number === target.dataset.value);
      if (!selected) return;
      const revealReturns = leg === "out" && result.sample.back && !result.outbound;
      if (leg === "out") {
        result.outbound = selected;
        if (result.inbound && !availableReturns(result.options.back, selected.flight).includes(result.inbound)) result.inbound = null;
      } else result.inbound = selected;
      result.trip = selectedItinerary(result.sample, result.outbound, result.inbound);
      const focus = revealReturns ? "back-flight-options" : target.id;
      render(focus);
      if (revealReturns) document.getElementById(focus).scrollIntoView({ block: "nearest" });
      break;
    }
    case "choose-route": {
      const trip = state.searchResult?.trip;
      if (!trip) return;
      const changesTrip = !sameTrip(trip, state.trip);
      if (changesTrip || !samePassengers(state.search.passengers, state.passengers)) {
        state.seats = resetSeats();
        state.activePassenger = 0;
        state.leg = "out";
      }
      if (changesTrip) {
        state.rental = null;
        state.editing = null;
      }
      state.trip = trip;
      seatNotice = "";
      state.passengers = { ...state.search.passengers };
      state.chosen = true;
      save();
      trackEvent("seats_opened");
      go("seats");
      break;
    }
    case "leg":
      if (state.trip[target.dataset.value]) state.leg = target.dataset.value;
      render(target.id);
      break;
    case "seat": {
      const seat = target.dataset.value;
      const assigned = state.seats[state.leg];
      const owner = assigned.indexOf(seat);
      if (owner >= 0 && owner !== state.activePassenger) {
        state.activePassenger = owner;
      } else {
        assigned[state.activePassenger] = owner >= 0 ? null : seat;
      }
      save();
      render(target.id);
      break;
    }
    case "edit-rental":
      state.editing = { ...(state.rental || standardRental(state.trip)) };
      state.rentalError = null;
      trackEvent("rental_opened");
      go("rental");
      break;
    case "remove-rental":
      state.rental = null;
      state.editing = null;
      save();
      trackEvent("rental_removed");
      render();
      document.querySelector('[data-action="edit-rental"]').focus({ preventScroll: true });
      break;
    case "rental-quantity": {
      if (!state.editing) return;
      const next = quantityOf(state.editing) + Number(target.dataset.value);
      if (next < 1 || next > maxRentalQuantity) return;
      state.editing.quantity = next;
      if (state.editing.returnQuantity === next) delete state.editing.returnQuantity;
      state.rentalError = null;
      render(next === 1 ? "rental-more" : next === maxRentalQuantity ? "rental-less" : target.id);
      break;
    }
    case "apply-rental": {
      const draft = state.editing;
      if (!draft) return;
      const isHome = draft.pickupPoint === "home";
      const address = draft.deliveryAddress?.trim();
      if (isHome && !homeAvailable(state.trip)) {
        showRentalError("pickup-point", "此航班已無法預約宅配，請改選取箱方式。");
        return;
      }
      if (isHome && !address) {
        showRentalError("delivery-address", "請填寫宅配送達地址。");
        return;
      }
      if (!validReturnPoints(draft, state.trip).some((point) => point.id === returnPoint(draft).id)) {
        showRentalError("return-airport", "請改選回程航班後可抵達的還箱據點，或沿用去程的件數與尺寸。");
        return;
      }
      state.rental = { ...draft };
      state.rental.pickupPoint = pickupPoint(draft, state.trip).id;
      state.rental.returnPoint = returnPoint(draft).id;
      state.rental.quantity = quantityOf(draft);
      if (isHome) state.rental.deliveryAddress = address;
      else delete state.rental.deliveryAddress;
      state.editing = null;
      state.rentalError = null;
      save();
      trackEvent("rental_added");
      go("seats");
      break;
    }
    case "start-auth":
      state.authFailed = false;
      go("authorize");
      break;
    case "start-supplement":
      state.authFailed = false;
      break;
    case "auth-fail":
      state.authFailed = true;
      trackEvent("authorization_failed");
      render();
      document.querySelector('[data-action="auth-success"]').focus({ preventScroll: true });
      break;
    case "auth-success":
      if (current.page === "supplement") {
        void submitBooking("confirmed", current.order);
      } else if (current.page === "authorize" && state.rental) void submitBooking("confirmed");
      break;
    case "ticket-only":
      if (current.page === "payment" && !state.rental) void submitBooking("ticket");
      break;
    case "ticket-pending":
      if (current.page === "authorize" && state.authFailed && state.rental) void submitBooking("pending");
      break;
  }
});
document.addEventListener("change", (event) => {
  const target = event.target;
  if (target.id === "seat-passenger") {
    state.activePassenger = Number(target.value);
    render(target.id);
    return;
  }
  if (!state.editing) return;
  if (target.name === "size" && sizes[target.value]) {
    state.editing.size = target.value;
    if (state.editing.returnSize === target.value) delete state.editing.returnSize;
  } else if (target.id === "return-size" && state.trip.back) {
    if (sizes[target.value] && target.value !== state.editing.size) state.editing.returnSize = target.value;
    else delete state.editing.returnSize;
  } else if (target.id === "return-quantity" && state.trip.back) {
    const next = Number(target.value);
    if (Number.isInteger(next) && next > 0 && next <= maxRentalQuantity && next !== quantityOf(state.editing)) {
      state.editing.returnQuantity = next;
    } else delete state.editing.returnQuantity;
  } else if (target.id === "pickup-point") {
    state.editing.pickupPoint = target.value;
  } else if (target.id === "return-airport") {
    state.editing.returnPoint = target.value;
    state.editing.airport = getPoint(target.value).code;
  } else return;
  state.rentalError = null;
  const returnFieldClosed = ["return-quantity", "return-size"].includes(target.id) && returnsBeforeInbound(state.editing, state.trip);
  render(returnFieldClosed ? "return-airport" : target.id);
});
document.addEventListener("input", (event) => {
  const target = event.target;
  if (target.id !== "delivery-address" || !state.editing) return;
  state.editing.deliveryAddress = target.value;
  if (state.rentalError?.field === target.id && target.value.trim()) {
    state.rentalError = null;
    document.getElementById("error-delivery-address")?.remove();
    target.removeAttribute("aria-invalid");
    target.setAttribute("aria-describedby", "delivery-hint");
  }
});
document.addEventListener("submit", (event) => {
  if (event.target.id === "account-form") { handleAccountForm(event); return; }
  if (event.target.id !== "flight-search") return;
  event.preventDefault();
  searchFlights();
});
document.querySelector(".skip").addEventListener("click", (event) => {
  event.preventDefault();
  app.focus();
});
window.addEventListener("hashchange", () => {
  bookingNotice = "";
  if (route().page === "authorize" && !state.rental) {
    window.location.replace("#payment");
    return;
  }
  render();
  if (route().page === "payment") trackEvent("payment_opened");
  if (route().page === "seats") void refreshSeatAvailability();
  if (isOrderRoute()) void refreshOrders();
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
});
if (route().page === "authorize" && !state.rental) window.location.replace("#payment");
render();
watchCloudForms();
