export type CourierRegion =
  | "Global"
  | "North America"
  | "Europe"
  | "India"
  | "Asia-Pacific";

export type PatternConfidence = "high" | "medium" | "low";

export interface TrackingPattern {
  regex: RegExp;
  confidence: PatternConfidence;
  note: string;
}

export interface Courier {
  id: string;
  name: string;
  shortCode: string;
  region: CourierRegion;
  countries: readonly string[];
  officialDomain: string;
  portalUrl: string;
  trackingUrlTemplate: string | null;
  supportsDeepLink: boolean;
  accentColor: string;
  sampleFormat: string;
  patterns: readonly TrackingPattern[];
}

export interface DetectionMatch {
  courier: Courier;
  confidence: PatternConfidence;
  note: string;
}

export const COURIER_REGIONS: readonly CourierRegion[] = [
  "Global",
  "North America",
  "Europe",
  "India",
  "Asia-Pacific",
] as const;

export const COURIERS: readonly Courier[] = [
  {
    id: "ups",
    name: "UPS",
    shortCode: "UPS",
    region: "Global",
    countries: ["United States", "Global"],
    officialDomain: "ups.com",
    portalUrl: "https://www.ups.com/track",
    trackingUrlTemplate: "https://www.ups.com/track?tracknum={tracking}",
    supportsDeepLink: true,
    accentColor: "#351c15",
    sampleFormat: "1Z999AA10123456784",
    patterns: [
      { regex: /^1Z[A-Z0-9]{16}$/, confidence: "high", note: "UPS 1Z format" },
      { regex: /^[TKHJ]\d{10}$/, confidence: "medium", note: "UPS InfoNotice / Waybill" },
    ],
  },
  {
    id: "fedex",
    name: "FedEx",
    shortCode: "FDX",
    region: "Global",
    countries: ["United States", "Global"],
    officialDomain: "fedex.com",
    portalUrl: "https://www.fedex.com/en-us/tracking.html",
    trackingUrlTemplate: "https://www.fedex.com/fedextrack/?trknbr={tracking}",
    supportsDeepLink: true,
    accentColor: "#4d148c",
    sampleFormat: "123456789012 (12, 15, or 20 digits)",
    patterns: [
      { regex: /^96\d{18,20}$/, confidence: "high", note: "FedEx Ground / SmartPost" },
      { regex: /^(\d{12}|\d{15}|\d{20})$/, confidence: "medium", note: "FedEx 12/15/20-digit" },
    ],
  },
  {
    id: "dhl-express",
    name: "DHL Express",
    shortCode: "DHL",
    region: "Global",
    countries: ["Germany", "Global"],
    officialDomain: "dhl.com",
    portalUrl: "https://www.dhl.com/global-en/home/tracking.html",
    trackingUrlTemplate:
      "https://www.dhl.com/global-en/home/tracking/tracking-express.html?submit=1&tracking-id={tracking}",
    supportsDeepLink: true,
    accentColor: "#b8860b",
    sampleFormat: "1234567890 (10 digits) or JD01...",
    patterns: [
      { regex: /^JD\d{18}$/, confidence: "high", note: "DHL piece ID" },
      { regex: /^\d{10}$/, confidence: "medium", note: "DHL Express 10-digit waybill" },
    ],
  },
  {
    id: "dhl-ecommerce",
    name: "DHL eCommerce",
    shortCode: "DHLe",
    region: "Global",
    countries: ["Global"],
    officialDomain: "dhl.com",
    portalUrl: "https://www.dhl.com/global-en/home/tracking.html",
    trackingUrlTemplate:
      "https://www.dhl.com/global-en/home/tracking.html?tracking-id={tracking}",
    supportsDeepLink: true,
    accentColor: "#a16207",
    sampleFormat: "GM2753224840123456",
    patterns: [
      { regex: /^(GM|LX|RX)[A-Z0-9]{10,22}$/, confidence: "high", note: "DHL eCommerce prefix" },
    ],
  },
  {
    id: "aramex",
    name: "Aramex",
    shortCode: "ARX",
    region: "Global",
    countries: ["UAE", "Middle East", "Global"],
    officialDomain: "aramex.com",
    portalUrl: "https://www.aramex.com/us/en/track/shipments",
    trackingUrlTemplate:
      "https://www.aramex.com/us/en/track/results?ShipmentNumber={tracking}",
    supportsDeepLink: true,
    accentColor: "#c8102e",
    sampleFormat: "12345678901 (10-11 digits)",
    patterns: [
      { regex: /^\d{10,11}$/, confidence: "low", note: "10-11 digit airway bill" },
    ],
  },
  {
    id: "usps",
    name: "USPS",
    shortCode: "USPS",
    region: "North America",
    countries: ["United States"],
    officialDomain: "tools.usps.com",
    portalUrl: "https://tools.usps.com/go/TrackConfirmAction_input",
    trackingUrlTemplate:
      "https://tools.usps.com/go/TrackConfirmAction?tLabels={tracking}",
    supportsDeepLink: true,
    accentColor: "#004b87",
    sampleFormat: "9400111899223344556677",
    patterns: [
      {
        regex: /^(94|93|92|91|95)\d{18,22}$/,
        confidence: "high",
        note: "USPS Intelligent Mail / Tracking",
      },
      { regex: /^[A-Z]{2}\d{9}US$/, confidence: "high", note: "USPS International (S10)" },
    ],
  },
  {
    id: "canada-post",
    name: "Canada Post",
    shortCode: "CPC",
    region: "North America",
    countries: ["Canada"],
    officialDomain: "canadapost-postescanada.ca",
    portalUrl: "https://www.canadapost-postescanada.ca/track-reperage/en#/home",
    trackingUrlTemplate:
      "https://www.canadapost-postescanada.ca/track-reperage/en#/search?searchFor={tracking}",
    supportsDeepLink: true,
    accentColor: "#cc0000",
    sampleFormat: "16 digits or EE123456789CA",
    patterns: [
      { regex: /^[A-Z]{2}\d{9}CA$/, confidence: "high", note: "Canada Post International" },
      { regex: /^\d{16}$/, confidence: "medium", note: "16-digit domestic parcel" },
    ],
  },
  {
    id: "purolator",
    name: "Purolator",
    shortCode: "PUR",
    region: "North America",
    countries: ["Canada"],
    officialDomain: "purolator.com",
    portalUrl: "https://www.purolator.com/en/shipping/tracker",
    trackingUrlTemplate: "https://www.purolator.com/en/shipping/tracker?pin={tracking}",
    supportsDeepLink: true,
    accentColor: "#1d3557",
    sampleFormat: "VDA123456789 (12-char PIN)",
    patterns: [
      { regex: /^[A-Z]{3}\d{9}$/, confidence: "medium", note: "Purolator 12-char PIN" },
    ],
  },
  {
    id: "royal-mail",
    name: "Royal Mail",
    shortCode: "RM",
    region: "Europe",
    countries: ["United Kingdom"],
    officialDomain: "royalmail.com",
    portalUrl: "https://www.royalmail.com/track-your-item",
    trackingUrlTemplate:
      "https://www.royalmail.com/track-your-item#/tracking-results/{tracking}",
    supportsDeepLink: true,
    accentColor: "#b91c1c",
    sampleFormat: "AB123456789GB",
    patterns: [
      { regex: /^[A-Z]{2}\d{9}GB$/, confidence: "high", note: "Royal Mail S10 format" },
    ],
  },
  {
    id: "evri",
    name: "Evri",
    shortCode: "EVRI",
    region: "Europe",
    countries: ["United Kingdom"],
    officialDomain: "evri.com",
    portalUrl: "https://www.evri.com/track-a-parcel",
    trackingUrlTemplate: "https://www.evri.com/track/parcel/{tracking}",
    supportsDeepLink: true,
    accentColor: "#0072ce",
    sampleFormat: "H0012A0012345678 (16 chars)",
    patterns: [
      { regex: /^H[A-Z0-9]{15}$/, confidence: "high", note: "Evri 16-char parcel code" },
    ],
  },
  {
    id: "dpd-uk",
    name: "DPD UK",
    shortCode: "DPD",
    region: "Europe",
    countries: ["United Kingdom", "Europe"],
    officialDomain: "dpd.co.uk",
    portalUrl: "https://www.dpd.co.uk/apps/tracking/",
    trackingUrlTemplate: "https://www.dpd.co.uk/apps/tracking/?reference={tracking}",
    supportsDeepLink: true,
    accentColor: "#dc0032",
    sampleFormat: "15501234567890 (14 digits)",
    patterns: [
      { regex: /^\d{14}$/, confidence: "medium", note: "DPD 14-digit parcel reference" },
    ],
  },
  {
    id: "deutsche-post",
    name: "Deutsche Post / DHL Paket",
    shortCode: "DP",
    region: "Europe",
    countries: ["Germany"],
    officialDomain: "dhl.de",
    portalUrl:
      "https://www.dhl.de/en/privatkunden/pakete-empfangen/verfolgen.html",
    trackingUrlTemplate:
      "https://www.dhl.de/en/privatkunden/pakete-empfangen/verfolgen.html?piececode={tracking}",
    supportsDeepLink: true,
    accentColor: "#a16207",
    sampleFormat: "00340434123456789012 or RX...DE",
    patterns: [
      { regex: /^[A-Z]{2}\d{9}DE$/, confidence: "high", note: "Germany S10 international" },
      { regex: /^0034\d{16}$/, confidence: "high", note: "DHL Paket 20-digit" },
    ],
  },
  {
    id: "la-poste",
    name: "La Poste / Colissimo",
    shortCode: "LP",
    region: "Europe",
    countries: ["France"],
    officialDomain: "laposte.fr",
    portalUrl: "https://www.laposte.fr/outils/suivre-vos-envois",
    trackingUrlTemplate:
      "https://www.laposte.fr/outils/suivre-vos-envois?code={tracking}",
    supportsDeepLink: true,
    accentColor: "#1e40af",
    sampleFormat: "6A12345678901 or CB123456789FR",
    patterns: [
      { regex: /^[A-Z]{2}\d{9}FR$/, confidence: "high", note: "France S10 international" },
      { regex: /^\d[A-Z]\d{11}$/, confidence: "high", note: "Colissimo 13-char" },
    ],
  },
  {
    id: "postnl",
    name: "PostNL",
    shortCode: "PNL",
    region: "Europe",
    countries: ["Netherlands"],
    officialDomain: "postnl.nl",
    portalUrl: "https://postnl.nl/tracktrace/",
    trackingUrlTemplate: "https://postnl.nl/tracktrace/?B={tracking}",
    supportsDeepLink: true,
    accentColor: "#ea580c",
    sampleFormat: "3SABCD123456789 or EA...NL",
    patterns: [
      { regex: /^3S[A-Z0-9]{11,15}$/, confidence: "high", note: "PostNL 3S barcode" },
      { regex: /^[A-Z]{2}\d{9}NL$/, confidence: "high", note: "Netherlands S10" },
    ],
  },
  {
    id: "gls",
    name: "GLS",
    shortCode: "GLS",
    region: "Europe",
    countries: ["Europe"],
    officialDomain: "gls-group.com",
    portalUrl: "https://gls-group.com/GROUP/en/parcel-tracking",
    trackingUrlTemplate:
      "https://gls-group.com/GROUP/en/parcel-tracking?match={tracking}",
    supportsDeepLink: true,
    accentColor: "#061960",
    sampleFormat: "11-digit parcel ID or Z-code",
    patterns: [],
  },
  {
    id: "correos",
    name: "Correos",
    shortCode: "COR",
    region: "Europe",
    countries: ["Spain"],
    officialDomain: "correos.es",
    portalUrl: "https://www.correos.es/es/en/tools/track",
    trackingUrlTemplate: "https://www.correos.es/es/en/tools/track?text={tracking}",
    supportsDeepLink: true,
    accentColor: "#1d4ed8",
    sampleFormat: "PQ123456789012345678901 or RR...ES",
    patterns: [
      { regex: /^[A-Z]{2}\d{9}ES$/, confidence: "high", note: "Spain S10 international" },
      { regex: /^PQ[A-Z0-9]{18,22}$/, confidence: "high", note: "Correos Paq code" },
    ],
  },
  {
    id: "swiss-post",
    name: "Swiss Post",
    shortCode: "CH",
    region: "Europe",
    countries: ["Switzerland"],
    officialDomain: "post.ch",
    portalUrl: "https://service.post.ch/ekp-web/ui/entry/search",
    trackingUrlTemplate: "https://service.post.ch/ekp-web/ui/entry/search/{tracking}",
    supportsDeepLink: true,
    accentColor: "#b45309",
    sampleFormat: "996012345678901234 or RA...CH",
    patterns: [
      { regex: /^[A-Z]{2}\d{9}CH$/, confidence: "high", note: "Switzerland S10" },
      { regex: /^99\d{16}$/, confidence: "high", note: "Swiss Post 18-digit" },
    ],
  },
  {
    id: "postnord",
    name: "PostNord",
    shortCode: "PN",
    region: "Europe",
    countries: ["Sweden", "Denmark", "Norway", "Finland"],
    officialDomain: "postnord.com",
    portalUrl: "https://www.postnord.com/track-and-trace/",
    trackingUrlTemplate:
      "https://www.postnord.com/track-and-trace/?shipmentId={tracking}",
    supportsDeepLink: true,
    accentColor: "#0099d8",
    sampleFormat: "RR123456789SE",
    patterns: [
      {
        regex: /^[A-Z]{2}\d{9}(SE|DK|NO|FI)$/,
        confidence: "high",
        note: "Nordic S10 international",
      },
    ],
  },
  {
    id: "india-post",
    name: "India Post",
    shortCode: "INP",
    region: "India",
    countries: ["India"],
    officialDomain: "indiapost.gov.in",
    portalUrl:
      "https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx",
    trackingUrlTemplate: null,
    supportsDeepLink: false,
    accentColor: "#b91c1c",
    sampleFormat: "EM123456789IN / RM123456789IN",
    patterns: [
      {
        regex: /^[A-Z]{2}\d{9}IN$/,
        confidence: "high",
        note: "India Post Speed Post / Registered",
      },
    ],
  },
  {
    id: "blue-dart",
    name: "Blue Dart",
    shortCode: "BD",
    region: "India",
    countries: ["India"],
    officialDomain: "bluedart.com",
    portalUrl: "https://www.bluedart.com/tracking",
    trackingUrlTemplate: null,
    supportsDeepLink: false,
    accentColor: "#003087",
    sampleFormat: "12345678901 (11-digit Waybill)",
    patterns: [
      { regex: /^\d{11}$/, confidence: "medium", note: "11-digit AWB" },
    ],
  },
  {
    id: "delhivery",
    name: "Delhivery",
    shortCode: "DLV",
    region: "India",
    countries: ["India"],
    officialDomain: "delhivery.com",
    portalUrl: "https://www.delhivery.com/tracking",
    trackingUrlTemplate: "https://www.delhivery.com/track-v2/package/{tracking}",
    supportsDeepLink: true,
    accentColor: "#dc2626",
    sampleFormat: "12 to 14 digit Waybill / AWB",
    patterns: [
      { regex: /^\d{13,14}$/, confidence: "low", note: "Delhivery 13-14 digit AWB" },
    ],
  },
  {
    id: "dtdc",
    name: "DTDC",
    shortCode: "DTDC",
    region: "India",
    countries: ["India"],
    officialDomain: "dtdc.in",
    portalUrl: "https://www.dtdc.in/tracking.asp",
    trackingUrlTemplate: null,
    supportsDeepLink: false,
    accentColor: "#1d4ed8",
    sampleFormat: "D12345678 or I12345678",
    patterns: [
      { regex: /^[A-Z]\d{8}$/, confidence: "high", note: "DTDC 9-char consignment" },
    ],
  },
  {
    id: "xpressbees",
    name: "Xpressbees",
    shortCode: "XB",
    region: "India",
    countries: ["India"],
    officialDomain: "xpressbees.com",
    portalUrl: "https://www.xpressbees.com/shipment/tracking",
    trackingUrlTemplate:
      "https://www.xpressbees.com/shipment/tracking?awbNo={tracking}",
    supportsDeepLink: true,
    accentColor: "#b45309",
    sampleFormat: "12 to 15 digit AWB",
    patterns: [],
  },
  {
    id: "australia-post",
    name: "Australia Post",
    shortCode: "AP",
    region: "Asia-Pacific",
    countries: ["Australia"],
    officialDomain: "auspost.com.au",
    portalUrl: "https://auspost.com.au/mypost/track/",
    trackingUrlTemplate: "https://auspost.com.au/mypost/track/details/{tracking}",
    supportsDeepLink: true,
    accentColor: "#c8102e",
    sampleFormat: "33X1234567890123 or EE...AU",
    patterns: [
      { regex: /^[A-Z]{2}\d{9}AU$/, confidence: "high", note: "Australia Post S10" },
      { regex: /^33[A-Z0-9]{10,20}$/, confidence: "high", note: "Australia Post domestic" },
    ],
  },
  {
    id: "japan-post",
    name: "Japan Post",
    shortCode: "JP",
    region: "Asia-Pacific",
    countries: ["Japan"],
    officialDomain: "post.japanpost.jp",
    portalUrl: "https://www.post.japanpost.jp/index_en.html",
    trackingUrlTemplate:
      "https://trackings.post.japanpost.jp/services/srv/search/direct?locale=en&reqCodeNo1={tracking}",
    supportsDeepLink: true,
    accentColor: "#cc0000",
    sampleFormat: "EJ123456789JP or 12 digits",
    patterns: [
      { regex: /^[A-Z]{2}\d{9}JP$/, confidence: "high", note: "Japan Post EMS / International" },
    ],
  },
  {
    id: "singpost",
    name: "Singapore Post",
    shortCode: "SGP",
    region: "Asia-Pacific",
    countries: ["Singapore"],
    officialDomain: "singpost.com",
    portalUrl: "https://www.singpost.com/track-items",
    trackingUrlTemplate: "https://www.singpost.com/track-items?track={tracking}",
    supportsDeepLink: true,
    accentColor: "#003da5",
    sampleFormat: "RB123456789SG",
    patterns: [
      { regex: /^[A-Z]{2}\d{9}SG$/, confidence: "high", note: "SingPost S10" },
    ],
  },
  {
    id: "sf-express",
    name: "SF Express",
    shortCode: "SF",
    region: "Asia-Pacific",
    countries: ["China", "Global"],
    officialDomain: "sf-express.com",
    portalUrl: "https://www.sf-express.com/chn/en/dynamic_function/waybill/",
    trackingUrlTemplate:
      "https://www.sf-express.com/chn/en/dynamic_function/waybill/#search/bill-number/{tracking}",
    supportsDeepLink: true,
    accentColor: "#1f2937",
    sampleFormat: "SF1234567890123",
    patterns: [
      { regex: /^SF\d{13}$/, confidence: "high", note: "SF Express 15-char waybill" },
    ],
  },
  {
    id: "cainiao",
    name: "Cainiao",
    shortCode: "CN",
    region: "Asia-Pacific",
    countries: ["China", "Global"],
    officialDomain: "global.cainiao.com",
    portalUrl: "https://global.cainiao.com/",
    trackingUrlTemplate:
      "https://global.cainiao.com/newDetail.htm?mailNoList={tracking}",
    supportsDeepLink: true,
    accentColor: "#1d4ed8",
    sampleFormat: "LP00123456789012",
    patterns: [
      {
        regex: /^(LP|CAINIAO)[A-Z0-9]{10,18}$/,
        confidence: "high",
        note: "Cainiao prefix",
      },
    ],
  },
] as const;

export const COURIER_BY_ID = new Map<string, Courier>(
  COURIERS.map((courier) => [courier.id, courier])
);

const CONFIDENCE_WEIGHT: Record<PatternConfidence, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

const CLEAN_REGEX = /[\s-]+/g;

export function normalizeTrackingNumber(raw: string): string {
  return raw.trim().replace(CLEAN_REGEX, "").toUpperCase();
}

export function detectCouriers(cleanedCode: string): DetectionMatch[] {
  if (!cleanedCode || cleanedCode.length < 6) return [];

  const matches: DetectionMatch[] = [];
  for (const courier of COURIERS) {
    let best: TrackingPattern | null = null;
    for (const rule of courier.patterns) {
      if (rule.regex.test(cleanedCode)) {
        if (
          !best ||
          CONFIDENCE_WEIGHT[rule.confidence] > CONFIDENCE_WEIGHT[best.confidence]
        ) {
          best = rule;
        }
      }
    }
    if (best) {
      matches.push({
        courier,
        confidence: best.confidence,
        note: best.note,
      });
    }
  }

  matches.sort(
    (a, b) => CONFIDENCE_WEIGHT[b.confidence] - CONFIDENCE_WEIGHT[a.confidence]
  );
  return matches;
}

export function buildOfficialTrackingUrl(
  courier: Courier,
  cleanedCode: string
): string {
  if (cleanedCode && courier.supportsDeepLink && courier.trackingUrlTemplate) {
    return courier.trackingUrlTemplate.replace(
      "{tracking}",
      encodeURIComponent(cleanedCode)
    );
  }
  return courier.portalUrl;
}
