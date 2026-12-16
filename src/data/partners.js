// Distribution partners, fetched from the site's CMS GraphQL endpoint
// (query `Partners` with filter categoryId = 3 | 2 | 1).
export const categories = [
  { id: 3, name: 'Croatia' },
  { id: 2, name: 'Balkans' },
  { id: 1, name: 'Rest of Europe' },
];

export const partners = {
  3: [
    { id: 7, name: 'Servis Invest Mrkonjić', address: 'Josipa Jovića 51, 21000 Split', phone: '+38521374383', email: 'info@si-mrkonjic.hr', country: 'Croatia' },
    { id: 6, name: 'Gastrodizajn', address: 'Velimira Škorpika 11b, 10000 Zagreb', phone: '+38515617124', email: 'info@gastrodizajn.hr', country: 'Croatia' },
    { id: 5, name: 'Komis', address: 'Ivana Pavla II 1B, 21212 Kaštel Sućurac', phone: '+38521246524 ', email: 'komis@komis.hr', country: 'Croatia' },
  ],
  2: [
    { id: 13, name: 'D&J Horeca', address: 'Vojislavljevića 46, 81 000 Podgorica', phone: '+382 67 756 500', email: 'info@djhoreca.com', country: 'Montenegro' },
    { id: 12, name: 'Frigotehnika 2000', address: 'Bogovinje bb., 1200 Tetovo', phone: '+389 70 224 946', email: 'office@frigotehnika2000.com.mk', country: 'Macedonia' },
    { id: 11, name: 'Alpeks Sarajevo', address: 'Krivoglavci bb, 71321 Krivoglavci', phone: '+387 33 424-865', email: 'info@alpeks.ba', country: 'BiH' },
    { id: 10, name: 'Frigotherm', address: 'Kneza Mutimira 4, 11050 Beograd', phone: '+381 63 644581', email: 'frigotherm@mts.rs', country: 'Serbia' },
    { id: 9, name: 'Gastromaster', address: 'Autoput br. 5 Novi Beograd, 11070 Beograd', phone: '+381 11 3170958', email: 'info@gastromaster.rs', country: 'Serbia' },
  ],
  1: [
    { id: 15, name: 'Kral-Gastro', address: 'Ringdijk 510, 2987 VZ Ridderkerk, Netherlands', phone: '+31 6 87596428', email: 'info@kralgastro.com', country: 'Netherlands' },
    { id: 14, name: 'Vomeca', address: 'Aalterstraat 86 C, 8755 Ruiselede, Belgium', phone: '+32 477 13 24 96', email: 'info@vomeca.be', country: 'Belgium' },
    { id: 8, name: 'Alpeks', address: 'Kidričeva ulica 5, 3000 Celje', phone: '+38634284711', email: 'gastro@alpeks.si', country: 'Slovenia' },
  ],
};
