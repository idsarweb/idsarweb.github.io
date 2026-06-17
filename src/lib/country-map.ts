/**
 * Mapping from openfootball team names to ISO Alpha-3 codes and flag emojis.
 *
 * Covers all nations that have appeared in any World Cup (1930–2022).
 * Historical names map to the modern successor state (e.g. West Germany → DEU).
 */
export interface CountryInfo {
  isoAlpha3: string;
  flagEmoji: string;
}

/**
 * Derive an ISO Alpha-2 region-indicator string from an Alpha-3 code so we
 * can build flag emojis automatically for common codes.
 */
function flag(isoAlpha2: string): string {
  // Regional indicator symbols: 🇦 = 0x1F1E6 … 🇿 = 0x1F1FF
  const base = 0x1f1e6;
  const a = isoAlpha2.charCodeAt(0) - 65 + base;
  const b = isoAlpha2.charCodeAt(1) - 65 + base;
  return String.fromCodePoint(a, b);
}

const countryMap: Record<string, CountryInfo> = {
  Algeria: { isoAlpha3: 'DZA', flagEmoji: flag('DZ') },
  Angola: { isoAlpha3: 'AGO', flagEmoji: flag('AO') },
  Argentina: { isoAlpha3: 'ARG', flagEmoji: flag('AR') },
  Australia: { isoAlpha3: 'AUS', flagEmoji: flag('AU') },
  Austria: { isoAlpha3: 'AUT', flagEmoji: flag('AT') },
  Belgium: { isoAlpha3: 'BEL', flagEmoji: flag('BE') },
  Bolivia: { isoAlpha3: 'BOL', flagEmoji: flag('BO') },
  'Bosnia-Herzegovina': { isoAlpha3: 'BIH', flagEmoji: flag('BA') },
  'Bosnia & Herzegovina': { isoAlpha3: 'BIH', flagEmoji: flag('BA') },
  Brazil: { isoAlpha3: 'BRA', flagEmoji: flag('BR') },
  Bulgaria: { isoAlpha3: 'BGR', flagEmoji: flag('BG') },
  Cameroon: { isoAlpha3: 'CMR', flagEmoji: flag('CM') },
  Canada: { isoAlpha3: 'CAN', flagEmoji: flag('CA') },
  'Cape Verde': { isoAlpha3: 'CPV', flagEmoji: flag('CV') },
  Chile: { isoAlpha3: 'CHL', flagEmoji: flag('CL') },
  China: { isoAlpha3: 'CHN', flagEmoji: flag('CN') },
  Colombia: { isoAlpha3: 'COL', flagEmoji: flag('CO') },
  'Costa Rica': { isoAlpha3: 'CRI', flagEmoji: flag('CR') },
  Croatia: { isoAlpha3: 'HRV', flagEmoji: flag('HR') },
  Cuba: { isoAlpha3: 'CUB', flagEmoji: flag('CU') },
  Curaçao: { isoAlpha3: 'CUW', flagEmoji: flag('CW') },
  'Czech Republic': { isoAlpha3: 'CZE', flagEmoji: flag('CZ') },
  Czechoslovakia: { isoAlpha3: 'CZE', flagEmoji: flag('CZ') },
  'Côte d\'Ivoire': { isoAlpha3: 'CIV', flagEmoji: flag('CI') },
  Denmark: { isoAlpha3: 'DNK', flagEmoji: flag('DK') },
  'Dutch East Indies': { isoAlpha3: 'IDN', flagEmoji: flag('ID') },
  'DR Congo': { isoAlpha3: 'COD', flagEmoji: flag('CD') },
  'East Germany': { isoAlpha3: 'DEU', flagEmoji: flag('DE') },
  Ecuador: { isoAlpha3: 'ECU', flagEmoji: flag('EC') },
  Egypt: { isoAlpha3: 'EGY', flagEmoji: flag('EG') },
  'El Salvador': { isoAlpha3: 'SLV', flagEmoji: flag('SV') },
  England: { isoAlpha3: 'GBR', flagEmoji: '\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}' },
  France: { isoAlpha3: 'FRA', flagEmoji: flag('FR') },
  Germany: { isoAlpha3: 'DEU', flagEmoji: flag('DE') },
  Ghana: { isoAlpha3: 'GHA', flagEmoji: flag('GH') },
  Greece: { isoAlpha3: 'GRC', flagEmoji: flag('GR') },
  Haiti: { isoAlpha3: 'HTI', flagEmoji: flag('HT') },
  Honduras: { isoAlpha3: 'HND', flagEmoji: flag('HN') },
  Hungary: { isoAlpha3: 'HUN', flagEmoji: flag('HU') },
  Iceland: { isoAlpha3: 'ISL', flagEmoji: flag('IS') },
  Iran: { isoAlpha3: 'IRN', flagEmoji: flag('IR') },
  Iraq: { isoAlpha3: 'IRQ', flagEmoji: flag('IQ') },
  Ireland: { isoAlpha3: 'IRL', flagEmoji: flag('IE') },
  Israel: { isoAlpha3: 'ISR', flagEmoji: flag('IL') },
  Italy: { isoAlpha3: 'ITA', flagEmoji: flag('IT') },
  Jamaica: { isoAlpha3: 'JAM', flagEmoji: flag('JM') },
  Japan: { isoAlpha3: 'JPN', flagEmoji: flag('JP') },
  Jordan: { isoAlpha3: 'JOR', flagEmoji: flag('JO') },
  Kuwait: { isoAlpha3: 'KWT', flagEmoji: flag('KW') },
  Mexico: { isoAlpha3: 'MEX', flagEmoji: flag('MX') },
  Morocco: { isoAlpha3: 'MAR', flagEmoji: flag('MA') },
  Netherlands: { isoAlpha3: 'NLD', flagEmoji: flag('NL') },
  'New Zealand': { isoAlpha3: 'NZL', flagEmoji: flag('NZ') },
  Nigeria: { isoAlpha3: 'NGA', flagEmoji: flag('NG') },
  'North Korea': { isoAlpha3: 'PRK', flagEmoji: flag('KP') },
  'Northern Ireland': { isoAlpha3: 'GBR', flagEmoji: '\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}' },
  Norway: { isoAlpha3: 'NOR', flagEmoji: flag('NO') },
  Panama: { isoAlpha3: 'PAN', flagEmoji: flag('PA') },
  Paraguay: { isoAlpha3: 'PRY', flagEmoji: flag('PY') },
  Peru: { isoAlpha3: 'PER', flagEmoji: flag('PE') },
  Poland: { isoAlpha3: 'POL', flagEmoji: flag('PL') },
  Portugal: { isoAlpha3: 'PRT', flagEmoji: flag('PT') },
  Qatar: { isoAlpha3: 'QAT', flagEmoji: flag('QA') },
  Romania: { isoAlpha3: 'ROU', flagEmoji: flag('RO') },
  Russia: { isoAlpha3: 'RUS', flagEmoji: flag('RU') },
  'Saudi Arabia': { isoAlpha3: 'SAU', flagEmoji: flag('SA') },
  Scotland: { isoAlpha3: 'GBR', flagEmoji: '\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}' },
  Senegal: { isoAlpha3: 'SEN', flagEmoji: flag('SN') },
  Serbia: { isoAlpha3: 'SRB', flagEmoji: flag('RS') },
  'Serbia and Montenegro': { isoAlpha3: 'SRB', flagEmoji: flag('RS') },
  Slovakia: { isoAlpha3: 'SVK', flagEmoji: flag('SK') },
  Slovenia: { isoAlpha3: 'SVN', flagEmoji: flag('SI') },
  'South Africa': { isoAlpha3: 'ZAF', flagEmoji: flag('ZA') },
  'South Korea': { isoAlpha3: 'KOR', flagEmoji: flag('KR') },
  'Soviet Union': { isoAlpha3: 'RUS', flagEmoji: flag('RU') },
  Spain: { isoAlpha3: 'ESP', flagEmoji: flag('ES') },
  Sweden: { isoAlpha3: 'SWE', flagEmoji: flag('SE') },
  Switzerland: { isoAlpha3: 'CHE', flagEmoji: flag('CH') },
  Togo: { isoAlpha3: 'TGO', flagEmoji: flag('TG') },
  'Trinidad and Tobago': { isoAlpha3: 'TTO', flagEmoji: flag('TT') },
  Tunisia: { isoAlpha3: 'TUN', flagEmoji: flag('TN') },
  Turkey: { isoAlpha3: 'TUR', flagEmoji: flag('TR') },
  USA: { isoAlpha3: 'USA', flagEmoji: flag('US') },
  Ukraine: { isoAlpha3: 'UKR', flagEmoji: flag('UA') },
  'United Arab Emirates': { isoAlpha3: 'ARE', flagEmoji: flag('AE') },
  'United States': { isoAlpha3: 'USA', flagEmoji: flag('US') },
  Uruguay: { isoAlpha3: 'URY', flagEmoji: flag('UY') },
  Uzbekistan: { isoAlpha3: 'UZB', flagEmoji: flag('UZ') },
  Wales: { isoAlpha3: 'GBR', flagEmoji: '\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}' },
  'West Germany': { isoAlpha3: 'DEU', flagEmoji: flag('DE') },
  Yugoslavia: { isoAlpha3: 'SRB', flagEmoji: flag('RS') },
  Zaire: { isoAlpha3: 'COD', flagEmoji: flag('CD') },
  // Aliases used in some data sets
  'Korea Republic': { isoAlpha3: 'KOR', flagEmoji: flag('KR') },
  'Korea DPR': { isoAlpha3: 'PRK', flagEmoji: flag('KP') },
  'IR Iran': { isoAlpha3: 'IRN', flagEmoji: flag('IR') },
  'Ivory Coast': { isoAlpha3: 'CIV', flagEmoji: flag('CI') },
};

export function getCountryInfo(name: string): CountryInfo {
  return (
    countryMap[name] ?? {
      isoAlpha3: name.slice(0, 3).toUpperCase(),
      flagEmoji: '🏳️',
    }
  );
}
