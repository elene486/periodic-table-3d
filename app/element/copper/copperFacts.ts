// Every fact shown on the copper page, with where it came from.
//
// How to write formulas in the text below:
//   Cu_2O      small number below      Cu^{2+}   small text above
//   **word**   bold                    [[melting]]   a value from VALUES
//   `29`       number font
//
// All sources were read on 21 and 22 December 2026.

export type Source = { name: string; url: string };

export const SOURCES = {
  pubchem: { name: "PubChem periodic table", url: "https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/JSON" },
  pubchemCopper: { name: "PubChem, copper", url: "https://pubchem.ncbi.nlm.nih.gov/element/29" },
  ciaawWeights: { name: "CIAAW atomic weights", url: "https://www.ciaaw.org/atomic-weights.htm" },
  ciaawCopper: { name: "CIAAW, copper", url: "https://www.ciaaw.org/copper.htm" },
  nist: { name: "NIST, copper", url: "https://physics.nist.gov/cgi-bin/Elements/elInfo.pl?element=29" },
  rsc: { name: "Royal Society of Chemistry, copper", url: "https://periodic-table.rsc.org/element/29/copper" },
  lanl: { name: "Los Alamos National Laboratory, copper", url: "https://www.lanl.gov/science-engineering/periodic-table/element/copper" },
  jlab: { name: "Jefferson Lab, copper", url: "https://education.jlab.org/itselemental/ele029.html" },
  configurations: { name: "OpenStax Chemistry 2e, 6.4", url: "https://openstax.org/books/chemistry-2e/pages/6-4-electronic-structure-of-atoms-electron-configurations" },
  corrosion: { name: "OpenStax Chemistry 2e, 17.6", url: "https://openstax.org/books/chemistry-2e/pages/17-6-corrosion" },
  transitionMetals: { name: "OpenStax Chemistry 2e, 19.1", url: "https://openstax.org/books/chemistry-2e/pages/19-1-occurrence-preparation-and-properties-of-transition-metals-and-their-compounds" },
  nitricAcid: { name: "OpenStax Chemistry 2e, 18.9", url: "https://openstax.org/books/chemistry-2e/pages/18-9-occurrence-preparation-and-compounds-of-oxygen" },
  resistivity: { name: "OpenStax University Physics 2, 9.3", url: "https://openstax.org/books/university-physics-volume-2/pages/9-3-resistivity-and-resistance" },
  heatTransfer: { name: "OpenStax University Physics 2, 1.6", url: "https://openstax.org/books/university-physics-volume-2/pages/1-6-mechanisms-of-heat-transfer" },
  heatedCopper: { name: "LibreTexts, The Chemistry of Copper", url: "https://chem.libretexts.org/Ancillary_Materials/Demos_Techniques_and_Experiments/Lecture_Demonstrations/Additional_Demos/The_Chemistry_of_Copper" },
  sulfuricAcid: { name: "University of Bristol, Sulfuric Acid", url: "https://www.chm.bris.ac.uk/motm/h2so4/h2so4h.htm" },
  water: { name: "ChemistryTalk, The Reactivity Series", url: "https://chemistrytalk.org/the-reactivity-series/" },
  patina: { name: "Study of historic copper patinas (PMC5503407)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5503407" },
  colorOfMetals: { name: "WebExhibits, Causes of Color", url: "https://www.webexhibits.org/causesofcolor/9.html" },
  colorArticle: { name: "Journal of Chemical Education 76, 200", url: "https://doi.org/10.1021/ed076p200" },
  usgs: { name: "US Geological Survey, Copper 2025", url: "https://pubs.usgs.gov/periodicals/mcs2025/mcs2025-copper.pdf" },
  epa: { name: "US EPA, Lead and Copper Rule", url: "https://www.epa.gov/dwreginfo/lead-and-copper-rule" },
  niosh: { name: "NIOSH Pocket Guide, copper", url: "https://www.cdc.gov/niosh/npg/npgd0150.html" },
  crystalCell: { name: "WebElements, copper crystal structure", url: "https://www.webelements.com/copper/crystal_structure.html" },
  crystals: { name: "OpenStax Chemistry 2e, 10.6", url: "https://openstax.org/books/chemistry-2e/pages/10-6-lattice-structures-in-crystalline-solids" },
  bending: { name: "Purdue University, structure of metals", url: "https://chemed.chem.purdue.edu/genchem/topicreview/bp/ch13/structure.php" },
  slip: { name: "DoITPoMS, Slip in CCP metals", url: "https://www.doitpoms.ac.uk/tlplib/slip/slip_in_ccp.php" },
  orbitalSizes: { name: "WebElements, copper atom sizes", url: "https://www.webelements.com/copper/atom_sizes.html" },
  nuclearCharge: { name: "WebElements, copper atom data", url: "https://www.webelements.com/copper/atoms.html" },
  nucleusSize: { name: "IAEA, Nuclear Charge Radii", url: "https://www-nds.iaea.org/radii" },
  shells: { name: "WebElements, copper atoms", url: "https://www.webelements.com/copper/atoms.html" },
  orbitalShapes: { name: "LibreTexts, 3D Representation of Orbitals", url: "https://chem.libretexts.org/Bookshelves/General_Chemistry/Map:_Chemistry_-_The_Central_Science_(Brown_et_al.)/06:_Electronic_Structure_of_Atoms/6.06:_3D_Representation_of_Orbitals" },
  roundShells: { name: "University of Michigan, Chem 461", url: "https://public.websites.umich.edu/~chem461/Ex9.pdf" },
  lewis: { name: "OpenStax Chemistry 2e, 7.3", url: "https://openstax.org/books/chemistry-2e/pages/7-3-lewis-symbols-and-structures" },
  group11: { name: "LibreTexts, Copper, Silver and Gold", url: "https://chem.libretexts.org/Bookshelves/General_Chemistry/Map:_General_Chemistry_(Petrucci_et_al.)/23:_The_Transition_Elements/23.6:_Group_11:_Copper_Silver_and_Gold" },
  positions: { name: "WebElements periodic table", url: "https://www.webelements.com/" },
  flameColors: { name: "LibreTexts, Flame Colors", url: "https://chem.libretexts.org/Ancillary_Materials/Demos_Techniques_and_Experiments/Lecture_Demonstrations/Additional_Demos/Flame_Colors" },
  flameBands: { name: "Journal of Pyrotechnics 18 (2003), Table 2", url: "https://www.jpyro.co.uk/wp-content/uploads/j18_1_fglk1.pdf" },
  nistLines: { name: "NIST Atomic Spectra Database, Cu I", url: "https://physics.nist.gov/PhysRefData/ASD/lines_form.html" },
  nuggetPhotos: { name: "images-of-elements.com", url: "https://images-of-elements.com/copper.php" },
} satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

export type Value = {
  value: string;
  unit?: string;
  source: SourceId;
  /** Extra detail for the pop-up, such as how we calculated it. */
  note?: string;
};

export const VALUES = {
  // Quick facts
  symbol: { value: "Cu", source: "pubchem" },
  atomicNumber: { value: "29", source: "pubchem" },
  atomicMass: { value: "63.546", unit: "u", source: "ciaawWeights", note: "Listed as 63.546(3): the last digit could be off by 3." },
  group: { value: "11", source: "pubchemCopper" },
  period: { value: "4", source: "pubchemCopper" },
  block: { value: "d", source: "rsc" },
  category: { value: "Transition metal", source: "pubchem" },
  state: { value: "Solid", source: "pubchem" },

  // Atom
  protons: { value: "29", source: "pubchem", note: "Same as the atomic number." },
  electrons: { value: "29", source: "pubchem", note: "A neutral atom has as many electrons as protons." },
  neutrons63: { value: "34", source: "ciaawCopper", note: "Calculated: 63 − 29 = 34." },
  neutrons65: { value: "36", source: "ciaawCopper", note: "Calculated: 65 − 29 = 36." },
  configFull: { value: "1s^{2} 2s^{2} 2p^{6} 3s^{2} 3p^{6} 3d^{10} 4s^{1}", source: "pubchemCopper", note: "PubChem writes 4s before 3d. The electrons are the same." },
  configShort: { value: "[Ar] 3d^{10} 4s^{1}", source: "nist" },
  charges: { value: "+1 and +2", source: "pubchem" },

  // Properties
  melting: { value: "1357.77", unit: "K", source: "pubchem" },
  meltingC: { value: "1084.62", unit: "°C", source: "pubchem", note: "Converted: 1357.77 − 273.15." },
  boiling: { value: "2835", unit: "K", source: "pubchem" },
  boilingC: { value: "2562", unit: "°C", source: "pubchem", note: "Converted: 2835 − 273.15, rounded." },
  density: { value: "8.933", unit: "g/cm^{3}", source: "pubchem" },

  // Crystal
  cellWidth: { value: "361.49", unit: "pm", source: "crystalCell" },
  neighbors: { value: "12", source: "crystals" },
  atomsPerCell: { value: "4", source: "crystals", note: "Counted by sharing: atoms on corners and faces belong to more than one cell." },
  spaceFilled: { value: "74", unit: "%", source: "crystals" },
  slipWays: { value: "12", source: "slip", note: "3 directions in each of 4 kinds of layer." },

  // Atom and nucleus sizes
  radius3d: { value: "32.5", unit: "pm", source: "orbitalSizes", note: "Calculated distance where a 3d electron is most likely to be." },
  radius4s: { value: "137.4", unit: "pm", source: "orbitalSizes", note: "Calculated distance where a 4s electron is most likely to be." },
  nucleus63: { value: "3.8823", unit: "fm", source: "nucleusSize", note: "Average (rms) radius of the electric charge." },
  nucleus65: { value: "3.9022", unit: "fm", source: "nucleusSize", note: "Average (rms) radius of the electric charge." },
  emptiness: { value: "35,000", source: "nucleusSize", note: "Calculated and rounded: 137.4 pm ÷ 3.8823 fm. The 137.4 pm is from WebElements." },

  // Isotopes
  mass63: { value: "62.929597", unit: "u", source: "ciaawCopper", note: "Listed as 62.929 597(3)." },
  mass65: { value: "64.927790", unit: "u", source: "ciaawCopper", note: "Listed as 64.927 790(5)." },
  abundance63: { value: "69.15", unit: "%", source: "ciaawCopper", note: "Listed as the fraction 0.6915(15)." },
  abundance65: { value: "30.85", unit: "%", source: "ciaawCopper", note: "Listed as the fraction 0.3085(15)." },

  // Real world
  wiringShare: { value: "60", unit: "%", source: "lanl", note: "Listed as “about 60%”." },
  worldMined: { value: "23 million", unit: "tonnes", source: "usgs", note: "Estimate for 2024." },
  chileMined: { value: "5.3 million", unit: "tonnes", source: "usgs", note: "Estimate for 2024." },
  yearsUsed: { value: "11,000", unit: "years", source: "jlab", note: "Listed as “at least 11,000 years”." },
  waterLimit: { value: "1.3", unit: "ppm", source: "epa", note: "US action level: water systems must act if more than 10% of taps tested are above it." },
  dustLimit: { value: "1", unit: "mg/m^{3}", source: "niosh", note: "Average over a work shift. Copper fume is listed separately." },
} satisfies Record<string, Value>;

export type ValueId = keyof typeof VALUES;

/** One short line. The term is shown in bold and opens the source. */
export type Line = { term: string; text: string; source: SourceId; note?: string };

export type Equation = { equation: string; label: string; source: SourceId; note?: string };

export const ATOM = {
  neutrons: { term: "Neutrons", text: "[[neutrons63]] in copper-63, or [[neutrons65]] in copper-65.", source: "ciaawCopper" },
  shorthand: { term: "[Ar]", text: "is a shortcut for argon's `18` electrons.", source: "configurations" },
  expected: "[Ar] 3d^{9} 4s^{2}",
  actual: "[Ar] 3d^{10} 4s^{1}",
  exception: [
    { term: "Similar energy:", text: "the 4s and 3d subshells are very close, so a small effect can change the order.", source: "configurations" },
    { term: "Full 3d is stable:", text: "one electron moves from 4s to 3d. That fills 3d with `10` electrons.", source: "configurations" },
  ],
  bonding: [
    { term: "Valence electrons:", text: "`1`, in the outer 4s subshell. A 3d electron can also be lost.", source: "nist", note: "Counted from the electron configuration." },
    { term: "Common charges:", text: "[[charges]].", source: "pubchem" },
    { term: "Cu^{+}", text: "has lost its 4s electron: `[Ar] 3d^{10}`.", source: "configurations", note: "Worked out from the configuration." },
    { term: "Cu^{2+}", text: "has lost one 3d electron too: `[Ar] 3d^{9}`.", source: "configurations", note: "Worked out from the configuration." },
  ],
} satisfies Record<string, Line | Line[] | string>;

export const CRYSTAL = {
  structure: [
    { term: "Face-centered cubic:", text: "an atom sits on every corner and in the middle of every face.", source: "crystals" },
    { term: "Unit cell:", text: "the smallest block that repeats. It is [[cellWidth]] wide.", source: "crystalCell" },
    { term: "Tightly packed:", text: "each atom touches [[neighbors]] others. Atoms fill [[spaceFilled]] of the space.", source: "crystals" },
  ],
  bending: [
    { term: "Layers slide:", text: "push hard enough and one layer of atoms slips over the next.", source: "bending" },
    { term: "Many ways to slip:", text: "this packing has [[slipWays]], so copper bends easily.", source: "slip" },
  ],
} satisfies Record<string, Line[]>;

export const CLOUD = {
  sizes: { term: "Subshell size:", text: "from [[radius3d]] for 3d to [[radius4s]] for 4s, the outer one.", source: "orbitalSizes" },
} satisfies Record<string, Line>;

/** Electrons in each shell, from the inside out. Source: shells. */
export const SHELLS = [2, 8, 18, 1];

export const DIAGRAMS = {
  shells: { term: "Shells:", text: "`29` electrons in rings of `2`, `8`, `18` and `1`. The outer one is the easiest to lose.", source: "shells", note: "The last part is worked out from the configuration." },
  boxes: { term: "Boxes:", text: "each box is one orbital. It holds up to `2` electrons with opposite spins, drawn as up and down arrows.", source: "configurations" },
  order: { term: "Filling order:", text: "4s fills before 3d.", source: "configurations" },
  lewis: { term: "Dots", text: "show the valence electrons. Copper has `1`, from 4s.", source: "lewis", note: "Counted from the configuration [Ar] 3d10 4s1." },
  octet: { term: "No octet rule here:", text: "it describes main group atoms, which often bond to reach `8` valence electrons. Transition metals don't follow it.", source: "lewis" },
  octetWhy: { term: "One reason:", text: "their d electrons can take part too. Copper loses one from 3d to make Cu^{2+}.", source: "configurations", note: "Worked out from the configuration of Cu2+, [Ar] 3d9." },
} satisfies Record<string, Line>;

export const ORBITALS = {
  phase: { term: "The two colors", text: "are the two phases of the electron's wave. They are math signs, not electric charges.", source: "orbitalShapes" },
  round: { term: "Full 3d is round:", text: "add all five d shapes and the bumps fill the gaps. That is copper's 3d.", source: "roundShells" },
  s: { term: "s:", text: "`1` orbital, shaped like a ball.", source: "orbitalShapes" },
  p: { term: "p:", text: "`3` orbitals. Each has two lobes along one axis.", source: "orbitalShapes" },
  d: { term: "d:", text: "`5` orbitals. Four have four lobes. The fifth has two lobes and a ring.", source: "orbitalShapes" },
} satisfies Record<string, Line>;

export const GROUP: Line = {
  term: "Group 11:", text: "copper, silver and gold conduct better than all other metals. Each has one outer s electron.", source: "group11",
};

/** One line in a spectrum: wavelength in nm, then strength compared with the others in its list. */
export type Peak = [nm: number, strength: number];

export const FLAME = {
  colors: [
    { name: "Copper metal", text: "Blue-green flame", source: "flameColors" },
    { name: "Copper acetate", text: "Green flame", source: "flameColors" },
  ] as { name: string; text: string; source: SourceId }[],
  lines: [
    { term: "Green light", text: "comes mostly from CuOH, a small molecule that forms in the flame.", source: "flameBands" },
    { term: "Blue light", text: "comes from CuCl. It forms when there is chlorine, as in copper chloride.", source: "flameBands" },
    { term: "Single copper atoms", text: "glow too, but only in thin, exact lines.", source: "nistLines" },
  ] as Line[],
  spectra: [
    {
      name: "CuOH in a flame", source: "flameBands", note: "Strength compared with the strongest CuOH peak, set to 100.",
      peaks: [[505, 46], [512, 44], [524, 75], [533, 84], [546, 100], [605, 10]],
    },
    {
      name: "CuCl in a flame", source: "flameBands", note: "Strength compared with the strongest CuCl peak, set to 100.",
      peaks: [
        [412, 6], [415, 12], [419, 12], [421, 22], [426, 27], [428, 35], [431, 61], [435, 41], [436, 100], [443, 46], [446, 82],
        [449, 31], [452, 35], [460, 16], [465, 9], [469, 7], [476, 5], [479, 7], [482, 11], [485, 13], [489, 21], [496, 12],
        [498, 17], [509, 6], [512, 6], [515, 3], [526, 4], [538, 5], [552, 4],
      ],
    },
    {
      name: "Single copper atoms", source: "nistLines", note: "The strongest lines from 400 to 700 nm, measured in air. Strength is NIST's rough scale, from lab light sources, not a flame.",
      peaks: [
        [402.2629, 1250], [406.2641, 2000], [458.697, 1300], [465.1124, 2000], [510.5541, 1500], [515.3235, 2000],
        [521.8202, 2500], [529.2517, 1650], [570.024, 1500], [578.2132, 1500],
      ],
    },
  ] as { name: string; source: SourceId; note: string; peaks: Peak[] }[],
};

export const NUCLEUS = {
  size: { term: "Tiny:", text: "its radius is [[nucleus63]]. The 4s cloud reaches about [[emptiness]] times farther.", source: "nucleusSize" },
} satisfies Record<string, Line>;

// Effective nuclear charge: how strongly each subshell is pulled inward. The
// electron cloud is drawn from these. Source: nuclearCharge.
export const EFFECTIVE_CHARGE = { "1s": 28.3386, "2s": 21.02, "2p": 25.1, "3s": 15.59, "3p": 14.73, "3d": 13.2, "4s": 5.84 };

/** The real nugget in the reference photos. Source: nuggetPhotos. */
export const NUGGET_GRAMS = 44;

export type Bar = { name: string; value: number };

export const CONDUCTIVITY = {
  electrical: {
    title: "Electricity",
    unit: "10^{7} per Ω·m, at 20 °C",
    decimals: 2,
    source: "resistivity",
    bars: [
      { name: "Silver", value: 6.29 },
      { name: "Copper", value: 5.95 },
      { name: "Gold", value: 4.1 },
      { name: "Aluminum", value: 3.77 },
    ],
  },
  heat: {
    title: "Heat",
    unit: "W per m·°C",
    decimals: 0,
    source: "heatTransfer",
    bars: [
      { name: "Silver", value: 420 },
      { name: "Copper", value: 390 },
      { name: "Gold", value: 318 },
      { name: "Aluminum", value: 220 },
    ],
  },
} satisfies Record<string, { title: string; unit: string; decimals: number; source: SourceId; bars: Bar[] }>;

export const PROPERTIES = {
  conductivity: { term: "Why so good?", text: "In a metal, some electrons move freely. They carry charge and energy.", source: "colorOfMetals" },
  color: [
    { term: "Blue light is absorbed:", text: "it has enough energy to lift electrons from 3d to 4s.", source: "colorArticle" },
    { term: "Red light bounces back,", text: "so copper looks reddish.", source: "colorOfMetals" },
    { term: "Most metals look silvery", text: "because they reflect all colors about equally.", source: "colorOfMetals" },
  ],
} satisfies Record<string, Line | Line[]>;

export const REACTIONS = {
  air: [
    { label: "Heated in **air**: turns black", equation: "2Cu + O_2 → 2CuO", source: "heatedCopper" },
  ],
  water: { term: "Water:", text: "no reaction, even with steam.", source: "water" },
  weakAcids: { term: "Hydrochloric or dilute sulfuric acid:", text: "no reaction. Copper can't push hydrogen out of acids.", source: "transitionMetals" },
  acids: [
    { label: "**Dilute nitric acid**: makes NO gas", equation: "3Cu + 8HNO_3 → 3Cu(NO_3)_2 + 2NO + 4H_2O", source: "nitricAcid", note: "The source names the products. We balanced the equation." },
    { label: "**Concentrated nitric acid**: makes brown NO_2 gas", equation: "Cu + 4HNO_3 → Cu(NO_3)_2 + 2NO_2 + 2H_2O", source: "nitricAcid", note: "The source names the products. We balanced the equation." },
    { label: "**Hot concentrated sulfuric acid**: makes SO_2 gas", equation: "Cu + 2H_2SO_4 → CuSO_4 + SO_2 + 2H_2O", source: "sulfuricAcid" },
  ],
  green: [
    { label: "**Red-brown**: oxygen makes copper(I) oxide", equation: "4Cu + O_2 → 2Cu_2O", source: "corrosion", note: "Doubled from the source to avoid fractions." },
    { label: "**Black**: more oxygen makes copper(II) oxide", equation: "2Cu_2O + O_2 → 4CuO", source: "corrosion", note: "Doubled from the source to avoid fractions." },
    { label: "**Green**: carbon dioxide and water join in", equation: "2CuO + CO_2 + H_2O → Cu_2CO_3(OH)_2", source: "corrosion" },
    { label: "**Green**: so does sulfur from polluted air", equation: "4CuO + SO_3 + 3H_2O → Cu_4SO_4(OH)_6", source: "corrosion" },
  ],
  patina: [
    { term: "Patina", text: "is the name of this green layer. It protects the copper below.", source: "corrosion" },
    { term: "On old roofs,", text: "the green is mostly the sulfur compound.", source: "patina" },
  ],
} satisfies Record<string, Line | Line[] | Equation[]>;

export const ISOTOPES = {
  lines: [
    { term: "Isotopes", text: "have the same protons but different neutrons.", source: "rsc" },
    { term: "Two are stable:", text: "copper-63 and copper-65. They don't decay.", source: "pubchemCopper" },
    { term: "Copper-63", text: "is more common: about 7 of every 10 atoms.", source: "ciaawCopper" },
  ],
  average: { term: "Atomic mass", text: "is an average. The common isotope counts more.", source: "rsc" },
  steps: ["62.9296 × 0.6915 = 43.516", "64.9278 × 0.3085 = 20.030", "43.516 + 20.030 = 63.546 u"],
  noSingleAtom: { term: "No single atom", text: "has a mass of `63.546 u`. It is either about 63 or about 65.", source: "ciaawCopper" },
} satisfies Record<string, Line | Line[] | string[]>;

export const REAL_WORLD = {
  found: [
    { term: "Native copper:", text: "sometimes it is found as pure metal, like this nugget.", source: "lanl" },
    { term: "Ores:", text: "most comes from minerals such as chalcopyrite and bornite.", source: "lanl" },
    { term: "Mining:", text: "Chile mined [[chileMined]] of the world's [[worldMined]] in 2024.", source: "usgs" },
  ],
  uses: [
    { term: "Wires and cables", text: "use about [[wiringShare]] of all copper.", source: "lanl" },
    { term: "Pipes and coins", text: "use it because it resists corrosion.", source: "jlab" },
    { term: "Alloys:", text: "bronze is copper with tin. Brass is copper with zinc.", source: "jlab" },
  ],
  history: [
    { term: "Very old:", text: "people have used copper for at least [[yearsUsed]].", source: "jlab" },
    { term: "Bronze Age:", text: "adding tin made harder, stronger tools.", source: "lanl" },
    { term: "Name:", text: "Cu comes from Latin cuprum, after the island of Cyprus.", source: "ciaawCopper" },
  ],
  safety: [
    { term: "Your body needs it,", text: "but only a tiny amount. Too much is harmful.", source: "lanl" },
    { term: "Tap water:", text: "US rules require action above [[waterLimit]].", source: "epa" },
    { term: "Dust:", text: "it irritates eyes and nose. The US work limit is [[dustLimit]].", source: "niosh" },
  ],
} satisfies Record<string, Line[]>;

export type Mistake = { wrong: string; right: string; source: SourceId };
export type Question = { question: string; answer: string; source: SourceId; note?: string };

export const MISTAKES: Mistake[] = [
  { wrong: "Copper is `[Ar] 3d^{9} 4s^{2}`.", right: "It is **`[Ar] 3d^{10} 4s^{1}`**. A full 3d is more stable.", source: "configurations" },
  { wrong: "Cu^{2+} is `[Ar] 3d^{8} 4s^{1}`.", right: "**4s electrons leave first**, so it is `[Ar] 3d^{9}`.", source: "configurations" },
  { wrong: "Mass is `63.546`, so there are `35` neutrons.", right: "Use the **mass number** of one isotope: `63 − 29 = 34`.", source: "ciaawCopper" },
  { wrong: "Copper fizzes in hydrochloric acid.", right: "**No reaction.** Copper doesn't release hydrogen from acids.", source: "transitionMetals" },
  { wrong: "Green copper is rust.", right: "**Rust is iron oxide.** Copper's green layer is patina.", source: "corrosion" },
];

export const QUESTIONS: Question[] = [
  { question: "How many neutrons are in copper-65?", answer: "`65 − 29 =` **`36` neutrons**", source: "ciaawCopper", note: "Calculated by us." },
  { question: "What is the short configuration of Cu^{2+}?", answer: "**`[Ar] 3d^{9}`**: it loses the 4s electron, then one 3d.", source: "configurations", note: "Worked out from the configuration." },
  { question: "Balance: `Cu + O_2 → CuO`", answer: "**`2Cu + O_2 → 2CuO`**", source: "heatedCopper" },
  { question: "How many moles are in `10.0 g` of copper?", answer: "`10.0 ÷ 63.546 =` **`0.157 mol`**", source: "ciaawWeights", note: "Calculated by us." },
  { question: "Why is atomic mass nearer 63 than 65?", answer: "**`69.15%`** of copper atoms are copper-63.", source: "ciaawCopper" },
];
