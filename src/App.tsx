import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  Gem,
  Sparkles,
  Flame,
  Plus,
  Trash2,
  RotateCcw,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  Scale,
  Coins,
  Building2,
  ChevronRight,
  X,
  RefreshCw,
  FileText,
  ShieldCheck,
  TrendingUp,
  Menu,
  Briefcase,
  Layers,
  Award,
  ArrowRightLeft,
  SlidersHorizontal,
  Download,
  ChevronDown,
  ArrowUpDown
} from 'lucide-react';

// ============================================================================
// CONSTANTS & PURITY / ACCOUNTING DEFINITIONS
// ============================================================================

const STORAGE_KEY = 'aurumvault_erp_v2';

const PURITY_MAP = {
  '24K': { label: '24K (999)', factor: 0.999, fineness: 999 },
  '22K': { label: '22K (916)', factor: 0.916, fineness: 916 },
  '18K': { label: '18K (750)', factor: 0.750, fineness: 750 },
  '14K': { label: '14K (585)', factor: 0.585, fineness: 585 },
  'NONE': { label: 'N/A (Cash/Service)', factor: 0, fineness: 0 }
};

const DAYBOOK_COLUMNS = [
  { key: 'date', label: 'DATE', align: 'left', isNumeric: false, width: 'min-w-[115px]' },
  { key: 'particulars', label: 'PARTICULARS', align: 'left', isNumeric: false, width: 'min-w-[270px]' },
  { key: 'ref', label: 'REF', align: 'center', isNumeric: false, width: 'min-w-[95px]' },
  { key: 'folio', label: 'FOLIO', align: 'center', isNumeric: false, width: 'min-w-[90px]' },
  { key: 'creditSale', label: 'CREDIT SALE', align: 'right', isNumeric: true, width: 'min-w-[125px]' },
  { key: 'creditPurchase', label: 'CREDIT PURCHASE', align: 'right', isNumeric: true, width: 'min-w-[145px]' },
  { key: 'cashPurchase', label: 'CASH PURCHASE', align: 'right', isNumeric: true, width: 'min-w-[135px]' },
  { key: 'cashSale', label: 'CASH SALE', align: 'right', isNumeric: true, width: 'min-w-[120px]' },
  { key: 'cashReceived', label: 'CASH RECEIVED', align: 'right', isNumeric: true, width: 'min-w-[135px]' },
  { key: 'payment', label: 'PAYMENT', align: 'right', isNumeric: true, width: 'min-w-[115px]' },
  { key: 'cashInHand', label: 'CASH IN HAND', align: 'right', isNumeric: true, width: 'min-w-[135px]' },
  { key: 'cost', label: 'COST', align: 'right', isNumeric: true, width: 'min-w-[115px]' },
  { key: 'profit', label: 'PROFIT', align: 'right', isNumeric: true, width: 'min-w-[115px]' },
  { key: 'expenses', label: 'EXPENSES', align: 'right', isNumeric: true, width: 'min-w-[115px]' }
];

// ============================================================================
// INITIAL REALISTIC DUBAI GOLD & JEWELLERY DEMO DATA
// ============================================================================

const INITIAL_DATA = {
  goldSpot24K: 325.00, // AED per gram (24K 999)
  openingCashInHand: 125000.00,
  bullionVaultOpeningFineGrams: 420.500,
  parties: [
    {
      id: 'PTY-001',
      name: 'Al Maktoum Bullion DMCC',
      type: 'Bullion Supplier',
      phone: '+971 4 368 9100',
      trn: '100294817200003',
      moneyBalance: -48500.00, // Negative = Payable by us, Positive = Receivable from them
      goldBalance: -150.000,   // Negative = Fine gold g payable by us
      notes: 'Primary DMCC 999.9 kilo bar & Tola bar supplier'
    },
    {
      id: 'PTY-002',
      name: 'Zayed Bin Rashid (VIP Client)',
      type: 'Retail/VIP Customer',
      phone: '+971 50 442 8891',
      trn: '',
      moneyBalance: 18500.00,  // Positive = Receivable from customer
      goldBalance: 24.500,     // Positive = Gold receivable (or advance unfixed)
      notes: 'Bridal bespoke orders & high-carat solitaire buyer'
    },
    {
      id: 'PTY-003',
      name: 'Master Craftsman Yusuf Karigar',
      type: 'Goldsmith Workshop',
      phone: '+971 55 910 3342',
      trn: '100481920100003',
      moneyBalance: -4200.00,  // Making charges payable
      goldBalance: 86.420,     // Fine gold issued to workshop for fabrication (Receivable)
      notes: 'Gold Souk Gate 3 workshop - 22K & 18K hand-setting'
    },
    {
      id: 'PTY-004',
      name: 'Noor Al Hayat Jewellers LLC',
      type: 'Wholesale Buyer',
      phone: '+971 4 226 7740',
      trn: '100391827300003',
      moneyBalance: 34250.00,
      goldBalance: 65.000,
      notes: 'B2B wholesale partner - Sharjah & Abu Dhabi branches'
    },
    {
      id: 'PTY-005',
      name: 'Emirates Gold Refinery',
      type: 'Refinery Partner',
      phone: '+971 4 347 1100',
      trn: '100119283400003',
      moneyBalance: 0.00,
      goldBalance: 0.000,
      notes: 'Scrap melting, fire assay, and 999 bar conversion'
    }
  ],
  daybookEntries: [
    {
      id: 'DB-1001',
      date: '2026-12-12',
      particulars: 'Al Maktoum Bullion DMCC - 150g 24K (999) Bullion Bar Credit Purchase',
      ref: 'PUR-881',
      folio: 'L-201',
      counterpartyId: 'PTY-001',
      purity: '24K',
      grossWeight: 150.000,
      fineWeight: 149.850,
      creditSale: 0,
      creditPurchase: 48500.00,
      cashPurchase: 0,
      cashSale: 0,
      cashReceived: 0,
      payment: 0,
      cost: 48500.00,
      profit: 0,
      expenses: 0
    },
    {
      id: 'DB-1002',
      date: '2026-12-12',
      particulars: 'Walk-in Showroom Sale - 22K Emirati Heritage Bangle Pair (Net 28.4g)',
      ref: 'CSH-402',
      folio: 'S-101',
      counterpartyId: '',
      purity: '22K',
      grossWeight: 28.400,
      fineWeight: 26.014,
      creditSale: 0,
      creditPurchase: 0,
      cashPurchase: 0,
      cashSale: 10450.00,
      cashReceived: 0,
      payment: 0,
      cost: 8620.00,
      profit: 1830.00,
      expenses: 0
    },
    {
      id: 'DB-1003',
      date: '2026-12-13',
      particulars: 'Noor Al Hayat Jewellers LLC - Wholesale 22K Necklaces Dispatch',
      ref: 'INV-104',
      folio: 'L-104',
      counterpartyId: 'PTY-004',
      purity: '22K',
      grossWeight: 120.000,
      fineWeight: 109.920,
      creditSale: 42500.00,
      creditPurchase: 0,
      cashPurchase: 0,
      cashSale: 0,
      cashReceived: 0,
      payment: 0,
      cost: 36100.00,
      profit: 6400.00,
      expenses: 0
    },
    {
      id: 'DB-1004',
      date: '2026-12-13',
      particulars: 'Old Gold Trade-In Buyback - Broken 21K Arabic Necklace (34.5g @ 87.5%)',
      ref: 'SCR-01',
      folio: 'M-301',
      counterpartyId: '',
      purity: '22K',
      grossWeight: 34.500,
      fineWeight: 29.584,
      creditSale: 0,
      creditPurchase: 0,
      cashPurchase: 9380.00,
      cashSale: 0,
      cashReceived: 0,
      payment: 0,
      cost: 9380.00,
      profit: 0,
      expenses: 0
    },
    {
      id: 'DB-1005',
      date: '2026-12-14',
      particulars: 'Zayed Bin Rashid (VIP Client) - Part Cash Receipt Against Bridal Account',
      ref: 'RCP-12',
      folio: 'L-102',
      counterpartyId: 'PTY-002',
      purity: 'NONE',
      grossWeight: 0,
      fineWeight: 0,
      creditSale: 0,
      creditPurchase: 0,
      cashPurchase: 0,
      cashSale: 0,
      cashReceived: 15000.00,
      payment: 0,
      cost: 0,
      profit: 0,
      expenses: 0
    },
    {
      id: 'DB-1006',
      date: '2026-12-14',
      particulars: 'Master Craftsman Yusuf Karigar - Making & Stone Setting Labour Payout',
      ref: 'PAY-09',
      folio: 'L-203',
      counterpartyId: 'PTY-003',
      purity: 'NONE',
      grossWeight: 0,
      fineWeight: 0,
      creditSale: 0,
      creditPurchase: 0,
      cashPurchase: 0,
      cashSale: 0,
      cashReceived: 0,
      payment: 4200.00,
      cost: 0,
      profit: 0,
      expenses: 0
    },
    {
      id: 'DB-1007',
      date: '2026-12-15',
      particulars: 'Zayed Bin Rashid (VIP Client) - 18K Solitaire Halo Ring Credit Order',
      ref: 'INV-109',
      folio: 'L-102',
      counterpartyId: 'PTY-002',
      purity: '18K',
      grossWeight: 14.200,
      fineWeight: 10.650,
      creditSale: 18500.00,
      creditPurchase: 0,
      cashPurchase: 0,
      cashSale: 0,
      cashReceived: 0,
      payment: 0,
      cost: 14100.00,
      profit: 4400.00,
      expenses: 0
    },
    {
      id: 'DB-1008',
      date: '2026-12-15',
      particulars: 'Deira Gold Souk Showroom - Armoured Courier, Assay & Security Expenses',
      ref: 'EXP-04',
      folio: 'E-501',
      counterpartyId: '',
      purity: 'NONE',
      grossWeight: 0,
      fineWeight: 0,
      creditSale: 0,
      creditPurchase: 0,
      cashPurchase: 0,
      cashSale: 0,
      cashReceived: 0,
      payment: 0,
      cost: 0,
      profit: 0,
      expenses: 1350.00
    }
  ],
  jewelleryStock: [
    {
      id: 'JW-22K-104',
      name: 'Royal Emirati Heritage Choker Set',
      category: 'Bridal Sets',
      karat: '22K',
      grossWeight: 68.400,
      stoneWeight: 1.400,
      makingChargePerGram: 45,
      stoneValue: 2200,
      status: 'In Stock'
    },
    {
      id: 'JW-18K-209',
      name: 'Solitaire Halo Marquise Engagement Ring',
      category: 'Rings',
      karat: '18K',
      grossWeight: 6.850,
      stoneWeight: 0.350,
      makingChargePerGram: 85,
      stoneValue: 14500,
      status: 'In Stock'
    },
    {
      id: 'JW-22K-315',
      name: 'Filigree Engraved Bahraini Bangle Pair',
      category: 'Bangles',
      karat: '22K',
      grossWeight: 42.100,
      stoneWeight: 0.000,
      makingChargePerGram: 38,
      stoneValue: 0,
      status: 'In Stock'
    },
    {
      id: 'JW-18K-412',
      name: 'Emerald & Pavé Diamond Drop Earrings',
      category: 'Earrings',
      karat: '18K',
      grossWeight: 11.600,
      stoneWeight: 0.900,
      makingChargePerGram: 75,
      stoneValue: 8900,
      status: 'Reserved'
    },
    {
      id: 'JW-22K-518',
      name: 'Lotus Temple Layered Rani Haar',
      category: 'Necklaces',
      karat: '22K',
      grossWeight: 54.250,
      stoneWeight: 1.250,
      makingChargePerGram: 42,
      stoneValue: 1850,
      status: 'In Stock'
    }
  ],
  diamondStock: [
    {
      id: 'DIA-GIA-749102',
      certLab: 'GIA',
      certNumber: 'GIA-2489104721',
      shape: 'Round',
      carats: 1.52,
      color: 'E',
      clarity: 'VVS1',
      cut: 'Triple Ex',
      costPerCarat: 28500,
      vaultLocation: 'Safe Box A-1',
      status: 'Available'
    },
    {
      id: 'DIA-GIA-883219',
      certLab: 'GIA',
      certNumber: 'GIA-6491028374',
      shape: 'Oval',
      carats: 2.04,
      color: 'F',
      clarity: 'VS1',
      cut: 'Excellent',
      costPerCarat: 24200,
      vaultLocation: 'Safe Box A-1',
      status: 'Available'
    },
    {
      id: 'DIA-IGI-339104',
      certLab: 'IGI',
      certNumber: 'IGI-592018472',
      shape: 'Emerald',
      carats: 1.80,
      color: 'D',
      clarity: 'IF',
      cut: 'Excellent',
      costPerCarat: 31000,
      vaultLocation: 'Safe Box A-2',
      status: 'Allocated to Order'
    },
    {
      id: 'DIA-PCL-009',
      certLab: 'Parcel',
      certNumber: 'MEL-DEF-VVS-09',
      shape: 'Round',
      carats: 14.50,
      color: 'E-F',
      clarity: 'VVS1-VVS2',
      cut: 'Ideal',
      costPerCarat: 3400,
      vaultLocation: 'Parcel Drawer B-4',
      status: 'Available'
    },
    {
      id: 'DIA-GIA-991042',
      certLab: 'GIA',
      certNumber: 'GIA-7381920455',
      shape: 'Pear',
      carats: 1.25,
      color: 'G',
      clarity: 'VS2',
      cut: 'Very Good',
      costPerCarat: 16800,
      vaultLocation: 'Safe Box A-3',
      status: 'Available'
    }
  ],
  scrapLots: [
    {
      id: 'SCR-2026-01',
      date: '2026-12-13',
      source: 'Walk-in Trade-In (Ref #441)',
      description: 'Broken 21K Arabic Necklace & Old Earrings',
      grossWeight: 34.500,
      testedPurityPct: 87.5,
      meltingLossPct: 2.0,
      netFineRecovered: 29.584,
      buybackPaidAED: 9380.00,
      status: 'In Melting Vault'
    },
    {
      id: 'SCR-2026-02',
      date: '2026-12-14',
      source: 'Zayed Bin Rashid (Exchange)',
      description: '18K Heavy Cuban Bracelet Old Stock',
      grossWeight: 48.000,
      testedPurityPct: 75.0,
      meltingLossPct: 1.5,
      netFineRecovered: 35.460,
      buybackPaidAED: 11250.00,
      status: 'In Melting Vault'
    }
  ]
};

// ============================================================================
// UTILITY FORMATTERS
// ============================================================================

const fmtAED = (val) => {
  const num = Number(val) || 0;
  return new Intl.NumberFormat('en-AE', {
    style: 'currency',
    currency: 'AED',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num);
};

const fmtGrams = (val, decimals = 3) => {
  const num = Number(val) || 0;
  return `${num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })} g`;
};

const getNowTimestamp = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
};

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // Persistent State Initialization
  const [appState, setAppState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load AurumVault state:', e);
    }
    return INITIAL_DATA;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (e) {
      console.error('Failed to save AurumVault state:', e);
    }
  }, [appState]);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3400 ? null : prev));
    }, 3600);
  }, []);

  const handleResetDemoData = () => {
    setAppState(INITIAL_DATA);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
    setConfirmResetOpen(false);
    showToast('Workspace reset to factory Dubai Bullion & Jewellery demo data.', 'info');
  };

  // ==========================================================================
  // LIVE GOLD RATES & EXECUTIVE KPIS (SYNCED WITH 14-COLUMN DAYBOOK)
  // ==========================================================================

  const rates = useMemo(() => {
    const r24 = Number(appState.goldSpot24K) || 325;
    return {
      '24K': r24,
      '22K': +(r24 * 0.916).toFixed(2),
      '18K': +(r24 * 0.750).toFixed(2),
      '14K': +(r24 * 0.585).toFixed(2)
    };
  }, [appState.goldSpot24K]);

  // Enrich Daybook rows with chronological running CASH IN HAND
  const enrichedDaybookRows = useMemo(() => {
    let runningCash = Number(appState.openingCashInHand) || 0;
    return (appState.daybookEntries || []).map((row) => {
      const cashSale = Number(row.cashSale) || 0;
      const cashReceived = Number(row.cashReceived) || 0;
      const cashPurchase = Number(row.cashPurchase) || 0;
      const payment = Number(row.payment) || 0;
      const expenses = Number(row.expenses) || 0;

      runningCash = +(runningCash + cashSale + cashReceived - cashPurchase - payment - expenses).toFixed(2);
      const totalSale = (Number(row.creditSale) || 0) + cashSale;
      const cost = Number(row.cost) || 0;
      const profit = row.profit !== undefined && row.profit !== null ? Number(row.profit) : (totalSale > 0 ? +(totalSale - cost).toFixed(2) : 0);

      return {
        ...row,
        creditSale: Number(row.creditSale) || 0,
        creditPurchase: Number(row.creditPurchase) || 0,
        cashPurchase,
        cashSale,
        cashReceived,
        payment,
        cashInHand: runningCash,
        cost,
        profit,
        expenses
      };
    });
  }, [appState.daybookEntries, appState.openingCashInHand]);

  const daybookTotals = useMemo(() => {
    return enrichedDaybookRows.reduce(
      (acc, r) => {
        acc.creditSale += r.creditSale;
        acc.creditPurchase += r.creditPurchase;
        acc.cashPurchase += r.cashPurchase;
        acc.cashSale += r.cashSale;
        acc.cashReceived += r.cashReceived;
        acc.payment += r.payment;
        acc.cashInHand = r.cashInHand;
        acc.cost += r.cost;
        acc.profit += r.profit;
        acc.expenses += r.expenses;
        return acc;
      },
      {
        creditSale: 0,
        creditPurchase: 0,
        cashPurchase: 0,
        cashSale: 0,
        cashReceived: 0,
        payment: 0,
        cashInHand: Number(appState.openingCashInHand) || 0,
        cost: 0,
        profit: 0,
        expenses: 0
      }
    );
  }, [enrichedDaybookRows, appState.openingCashInHand]);

  const kpis = useMemo(() => {
    const cashAndBank = daybookTotals.cashInHand;
    let bullionVaultFineGrams = Number(appState.bullionVaultOpeningFineGrams) || 420.5;

    enrichedDaybookRows.forEach((row) => {
      if (row.fineWeight > 0) {
        if (row.creditPurchase > 0 || row.cashPurchase > 0) {
          bullionVaultFineGrams += Number(row.fineWeight);
        } else if (row.creditSale > 0 || row.cashSale > 0) {
          bullionVaultFineGrams -= Number(row.fineWeight);
        }
      }
    });

    // Party Receivables / Payables (Money & Fine Gold)
    let moneyReceivable = 0;
    let moneyPayable = 0;
    let goldReceivable = 0;
    let goldPayable = 0;

    appState.parties.forEach((p) => {
      if (p.moneyBalance > 0) moneyReceivable += p.moneyBalance;
      if (p.moneyBalance < 0) moneyPayable += Math.abs(p.moneyBalance);
      if (p.goldBalance > 0) goldReceivable += p.goldBalance;
      if (p.goldBalance < 0) goldPayable += Math.abs(p.goldBalance);
    });

    // Jewellery Stock Valuation (In Stock & Reserved)
    let jewelleryStockAED = 0;
    let jewelleryFineGrams = 0;
    appState.jewelleryStock.forEach((item) => {
      if (item.status !== 'Sold') {
        const netWt = Math.max(0, item.grossWeight - item.stoneWeight);
        const factor = PURITY_MAP[item.karat]?.factor || 0.75;
        const fineWt = netWt * factor;
        const metalVal = fineWt * rates['24K'];
        const makingVal = netWt * item.makingChargePerGram;
        jewelleryStockAED += metalVal + makingVal + (Number(item.stoneValue) || 0);
        jewelleryFineGrams += fineWt;
      }
    });

    // Diamond Stock Valuation
    let diamondStockAED = 0;
    appState.diamondStock.forEach((d) => {
      if (d.status !== 'Sold') {
        diamondStockAED += (Number(d.carats) || 0) * (Number(d.costPerCarat) || 0);
      }
    });

    // Scrap Vault Fine Gold
    let scrapFineGrams = 0;
    appState.scrapLots.forEach((s) => {
      if (s.status === 'In Melting Vault') {
        scrapFineGrams += Number(s.netFineRecovered) || 0;
      }
    });

    return {
      cashAndBank,
      bullionVaultFineGrams: Math.max(0, bullionVaultFineGrams),
      moneyReceivable,
      moneyPayable,
      goldReceivable,
      goldPayable,
      jewelleryStockAED,
      jewelleryFineGrams,
      diamondStockAED,
      scrapFineGrams,
      totalSales: daybookTotals.creditSale + daybookTotals.cashSale,
      totalProfit: daybookTotals.profit,
      totalExpenses: daybookTotals.expenses
    };
  }, [appState, rates, daybookTotals, enrichedDaybookRows]);

  // ==========================================================================
  // CORE DAYBOOK ENGINE: ADD 14-COLUMN ROW & SYNC PARTY MONEY / GOLD LEDGERS
  // ==========================================================================

  const addDaybookEntry = useCallback(
    (entryPayload) => {
      const creditSale = +(Number(entryPayload.creditSale) || 0).toFixed(2);
      const creditPurchase = +(Number(entryPayload.creditPurchase) || 0).toFixed(2);
      const cashPurchase = +(Number(entryPayload.cashPurchase) || 0).toFixed(2);
      const cashSale = +(Number(entryPayload.cashSale) || 0).toFixed(2);
      const cashReceived = +(Number(entryPayload.cashReceived) || 0).toFixed(2);
      const payment = +(Number(entryPayload.payment) || 0).toFixed(2);
      const cost = +(Number(entryPayload.cost) || 0).toFixed(2);
      const expenses = +(Number(entryPayload.expenses) || 0).toFixed(2);

      const totalSale = creditSale + cashSale;
      const computedProfit =
        entryPayload.profit !== undefined && entryPayload.profit !== ''
          ? +(Number(entryPayload.profit) || 0).toFixed(2)
          : totalSale > 0
          ? +(totalSale - cost).toFixed(2)
          : 0;

      const grossWeight = +(Number(entryPayload.grossWeight) || 0).toFixed(3);
      const purity = entryPayload.purity || 'NONE';
      const factor = PURITY_MAP[purity]?.factor || 0;
      const fineWeight =
        entryPayload.fineWeight !== undefined && entryPayload.fineWeight !== ''
          ? +(Number(entryPayload.fineWeight) || 0).toFixed(3)
          : +(grossWeight * factor).toFixed(3);

      const hasAnyValue =
        creditSale > 0 ||
        creditPurchase > 0 ||
        cashPurchase > 0 ||
        cashSale > 0 ||
        cashReceived > 0 ||
        payment > 0 ||
        expenses > 0 ||
        fineWeight > 0;

      if (!hasAnyValue) {
        showToast('Please enter a valid monetary amount or metal weight.', 'error');
        return false;
      }

      const newId = `DB-${1001 + (appState.daybookEntries?.length || 0)}`;
      const newRow = {
        id: newId,
        date: entryPayload.date || getNowTimestamp().split(' ')[0],
        particulars: entryPayload.particulars?.trim() || 'Daybook Transaction',
        ref: entryPayload.ref?.trim() || `REF-${Math.floor(100 + Math.random() * 900)}`,
        folio: entryPayload.folio?.trim() || 'GEN-01',
        counterpartyId: entryPayload.counterpartyId || '',
        purity,
        grossWeight,
        fineWeight,
        creditSale,
        creditPurchase,
        cashPurchase,
        cashSale,
        cashReceived,
        payment,
        cost,
        profit: computedProfit,
        expenses
      };

      // Automatically synchronize Counterparty Money & Metal Ledgers
      const updatedParties = appState.parties.map((party) => {
        if (!newRow.counterpartyId || party.id !== newRow.counterpartyId) return party;

        // Money balance impact:
        // Credit Sale increases Receivable (+), Cash Received decreases Receivable (-)
        // Credit Purchase increases Payable (-), Payment decreases Payable (+)
        let moneyDelta = 0;
        moneyDelta += creditSale;
        moneyDelta -= cashReceived;
        moneyDelta -= creditPurchase;
        moneyDelta += payment;

        // Metal balance impact (if gold weight specified for party):
        let goldDelta = 0;
        if (fineWeight > 0) {
          if (entryPayload.metalDirection === 'ISSUE') {
            goldDelta += fineWeight; // Gold receivable from party/karigar
          } else if (entryPayload.metalDirection === 'RECEIVE') {
            goldDelta -= fineWeight; // Gold received from party
          }
        }

        return {
          ...party,
          moneyBalance: +(party.moneyBalance + moneyDelta).toFixed(2),
          goldBalance: +(party.goldBalance + goldDelta).toFixed(3)
        };
      });

      setAppState((prev) => ({
        ...prev,
        parties: updatedParties,
        daybookEntries: [...(prev.daybookEntries || []), newRow]
      }));

      showToast(`Recorded ${newId} (${newRow.ref}) in Daybook register.`, 'success');
      return newId;
    },
    [appState.daybookEntries, appState.parties, showToast]
  );

  const deleteDaybookEntry = useCallback(
    (entryId) => {
      setAppState((prev) => ({
        ...prev,
        daybookEntries: (prev.daybookEntries || []).filter((e) => e.id !== entryId)
      }));
      showToast(`Removed entry ${entryId} from Daybook register.`, 'info');
    },
    [showToast]
  );

  // ==========================================================================
  // NAVIGATION CONFIG
  // ==========================================================================

  const navItems = [
    { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
    { id: 'daybook', label: 'Daybook Register', icon: BookOpen, badge: (appState.daybookEntries || []).length },
    { id: 'ledgers', label: 'Money & Gold Ledgers', icon: Users, badge: appState.parties.length },
    { id: 'jewellery', label: 'Stock Jewellery', icon: Sparkles, badge: appState.jewelleryStock.filter((i) => i.status !== 'Sold').length },
    { id: 'diamonds', label: 'Stock Diamond', icon: Gem, badge: appState.diamondStock.filter((d) => d.status !== 'Sold').length },
    { id: 'scrap', label: 'Old Gold & Refining', icon: Flame, badge: appState.scrapLots.filter((s) => s.status === 'In Melting Vault').length }
  ];

  return (
    <div className="min-h-screen text-slate-900 flex flex-col lg:flex-row font-sans antialiased">
      {/* Toast Notification Banner */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl shadow-[0_20px_60px_rgba(31,38,135,0.25)] border backdrop-blur-2xl text-sm font-semibold transition-all ${
            toast.type === 'error'
              ? 'bg-rose-500/70 text-white border-white/40'
              : toast.type === 'info'
              ? 'bg-white/[0.65] text-slate-900 border-white/70'
              : 'bg-emerald-500/70 text-white border-white/40'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-white shrink-0" />
          ) : (
            <CheckCircle2 className={`w-5 h-5 shrink-0 ${toast.type === 'info' ? 'text-indigo-600' : 'text-white'}`} />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Confirm Reset Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/[0.35] backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white/[0.72] backdrop-blur-2xl rounded-2xl max-w-md w-full p-6 shadow-[0_20px_60px_rgba(31,38,135,0.22)] border border-white/[0.55]">
            <div className="flex items-center gap-3 text-amber-600 mb-3">
              <RotateCcw className="w-6 h-6" />
              <h3 className="text-lg font-bold text-slate-900">Reset Demo Data?</h3>
            </div>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              This will restore all Daybook vouchers, Money/Gold counterparty ledgers, Jewellery tags, Diamond parcels, and Scrap lots back to the initial Dubai showroom dataset.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-white/50"
              >
                Cancel
              </button>
              <button
                onClick={handleResetDemoData}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-amber-400 to-orange-500 text-white hover:from-amber-300 hover:to-orange-400 shadow-[0_6px_22px_rgba(31,38,135,0.12)]"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Header */}
      <div className="lg:hidden bg-slate-900/[0.55] backdrop-blur-2xl text-white px-4 py-3 flex items-center justify-between border-b border-white/10 sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-400 via-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-black shadow-lg shadow-violet-500/30">
            AV
          </div>
          <div>
            <span className="font-bold tracking-tight text-base">AurumVault</span>
            <span className="text-[10px] block text-indigo-200/90 uppercase tracking-widest">Bullion & Jewellery ERP</span>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl bg-white/10 text-white border border-white/[0.15] backdrop-blur-md"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Glass Sidebar */}
      <aside
        className={`${
          mobileMenuOpen ? 'fixed inset-0 top-14 z-30 block' : 'hidden'
        } lg:block lg:w-72 lg:shrink-0 bg-slate-900/50 backdrop-blur-2xl text-slate-100 flex flex-col justify-between border-r border-white/10 lg:sticky lg:top-0 lg:h-screen overflow-y-auto`}
      >
        <div>
          {/* Brand Header */}
          <div className="hidden lg:flex items-center gap-3 px-6 py-6 border-b border-white/10">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-400 via-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-violet-500/30">
              AV
            </div>
            <div>
              <h1 className="font-bold text-white tracking-tight text-lg leading-none">AurumVault</h1>
              <p className="text-[11px] text-indigo-200/90 tracking-widest uppercase mt-1 font-medium">
                Dubai Jewellery CRM & ERP
              </p>
            </div>
          </div>

          {/* Live Gold Spot Ticker Card inside Sidebar */}
          <div className="mx-4 mt-5 p-4 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/[0.15] shadow-[0_8px_32px_rgba(0,0,0,0.18)]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
                Live Dubai Gold Spot
              </span>
              <span className="text-[11px] text-slate-300">AED / g</span>
            </div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-semibold text-slate-200">24K:</span>
              <input
                type="number"
                step="0.50"
                min="50"
                value={appState.goldSpot24K}
                onChange={(e) =>
                  setAppState((prev) => ({
                    ...prev,
                    goldSpot24K: Math.max(1, parseFloat(e.target.value) || 0)
                  }))
                }
                className="w-full bg-white/10 border border-white/20 focus:border-indigo-300/70 focus:bg-white/[0.15] rounded-lg px-2.5 py-1.5 text-right font-mono font-bold text-amber-200 text-sm outline-none backdrop-blur-md"
              />
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-center pt-2 border-t border-white/10">
              <div className="bg-white/10 rounded-lg py-1 px-1 border border-white/10">
                <div className="text-[10px] text-slate-300">22K (916)</div>
                <div className="text-xs font-mono font-semibold text-white">{rates['22K']}</div>
              </div>
              <div className="bg-white/10 rounded-lg py-1 px-1 border border-white/10">
                <div className="text-[10px] text-slate-300">18K (750)</div>
                <div className="text-xs font-mono font-semibold text-white">{rates['18K']}</div>
              </div>
              <div className="bg-white/10 rounded-lg py-1 px-1 border border-white/10">
                <div className="text-[10px] text-slate-300">14K (585)</div>
                <div className="text-xs font-mono font-semibold text-white">{rates['14K']}</div>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="px-3 py-5 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? 'bg-gradient-to-r from-indigo-500/70 to-violet-500/50 text-white border border-white/20 shadow-[0_6px_20px_rgba(99,102,241,0.35)]'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`text-[11px] font-mono px-2 py-0.5 rounded-full ${
                        active ? 'bg-white/20 text-white' : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Vault Audit Footer */}
        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-xs text-slate-300 px-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>14-Column Daybook & Vault Sync</span>
          </div>
          <button
            onClick={() => setConfirmResetOpen(true)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium bg-white/10 hover:bg-white/20 text-slate-100 border border-white/[0.15] backdrop-blur-md transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
            Reset Demo Data
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-[1680px] mx-auto w-full">
        {activeTab === 'dashboard' && (
          <DashboardModule
            kpis={kpis}
            rates={rates}
            appState={appState}
            enrichedDaybookRows={enrichedDaybookRows}
            daybookTotals={daybookTotals}
            setActiveTab={setActiveTab}
          />
        )}
        {activeTab === 'daybook' && (
          <DaybookModule
            appState={appState}
            setAppState={setAppState}
            rates={rates}
            enrichedDaybookRows={enrichedDaybookRows}
            daybookTotals={daybookTotals}
            addDaybookEntry={addDaybookEntry}
            deleteDaybookEntry={deleteDaybookEntry}
            showToast={showToast}
          />
        )}
        {activeTab === 'ledgers' && (
          <LedgersModule
            appState={appState}
            setAppState={setAppState}
            rates={rates}
            enrichedDaybookRows={enrichedDaybookRows}
            addDaybookEntry={addDaybookEntry}
            showToast={showToast}
          />
        )}
        {activeTab === 'jewellery' && (
          <JewelleryStockModule
            appState={appState}
            setAppState={setAppState}
            rates={rates}
            addDaybookEntry={addDaybookEntry}
            showToast={showToast}
          />
        )}
        {activeTab === 'diamonds' && (
          <DiamondStockModule
            appState={appState}
            setAppState={setAppState}
            showToast={showToast}
          />
        )}
        {activeTab === 'scrap' && (
          <ScrapRefiningModule
            appState={appState}
            setAppState={setAppState}
            rates={rates}
            addDaybookEntry={addDaybookEntry}
            showToast={showToast}
          />
        )}
      </main>
    </div>
  );
}

// ============================================================================
// MODULE 1: EXECUTIVE DASHBOARD OVERVIEW
// ============================================================================

function DashboardModule({ kpis, rates, appState, enrichedDaybookRows, daybookTotals, setActiveTab }) {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Executive Vault & Treasury Overview</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Real-time Cash in Hand, Gross Profit, Bullion reserves, counterparty exposures, and showroom stock valuation.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setActiveTab('daybook')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400 text-white text-sm font-semibold shadow-[0_6px_22px_rgba(31,38,135,0.12)] transition-all"
          >
            <BookOpen className="w-4 h-4" />
            Open Daybook Register
          </button>
          <button
            onClick={() => setActiveTab('scrap')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-white text-sm font-semibold shadow-[0_6px_22px_rgba(31,38,135,0.12)] transition-all"
          >
            <Flame className="w-4 h-4" />
            Old Gold Buyback
          </button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Cash in Hand */}
        <div className="bg-white/[0.55] backdrop-blur-xl rounded-2xl p-5 border border-white/60 shadow-[0_8px_32px_rgba(31,38,135,0.12)]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">Closing Cash In Hand</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-400/20 text-emerald-700 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">{fmtAED(kpis.cashAndBank)}</div>
          <p className="text-xs text-slate-600 mt-2 flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
            Synced with Daybook Register
          </p>
        </div>

        {/* Card 2: Fine Gold Vault Position */}
        <div className="bg-gradient-to-br from-indigo-500/80 via-violet-500/75 to-fuchsia-500/75 backdrop-blur-xl text-white rounded-2xl p-5 border border-white/30 shadow-[0_12px_40px_rgba(99,102,241,0.35)]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/90">Fine Gold Vault (24K Eq.)</span>
            <div className="w-9 h-9 rounded-xl bg-white/20 text-white flex items-center justify-center">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-white">
            {fmtGrams(kpis.bullionVaultFineGrams)}
          </div>
          <p className="text-xs text-white/75 mt-2 font-mono tabular-nums">
            Spot Value: {fmtAED(kpis.bullionVaultFineGrams * rates['24K'])}
          </p>
        </div>

        {/* Card 3: Daybook Sales & Gross Profit */}
        <div className="bg-white/[0.55] backdrop-blur-xl rounded-2xl p-5 border border-white/60 shadow-[0_8px_32px_rgba(31,38,135,0.12)]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">Daybook Sales & Profit</span>
            <div className="w-9 h-9 rounded-xl bg-blue-400/20 text-blue-700 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Total Sales:</span>
              <span className="font-mono font-bold tabular-nums text-slate-900">{fmtAED(kpis.totalSales)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Net Profit:</span>
              <span className="font-mono font-bold tabular-nums text-emerald-700">+{fmtAED(kpis.totalProfit)}</span>
            </div>
          </div>
        </div>

        {/* Card 4: Money & Metal Receivable / Payable */}
        <div className="bg-white/[0.55] backdrop-blur-xl rounded-2xl p-5 border border-white/60 shadow-[0_8px_32px_rgba(31,38,135,0.12)]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">Party Receivables / Payables</span>
            <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-700 flex items-center justify-center">
              <Scale className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Money Rec / Pay:</span>
              <span className="font-mono font-bold tabular-nums text-xs">
                <span className="text-emerald-700">{fmtAED(kpis.moneyReceivable)}</span> /{' '}
                <span className="text-rose-700">{fmtAED(kpis.moneyPayable)}</span>
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Gold Rec / Pay:</span>
              <span className="font-mono font-bold tabular-nums text-xs">
                <span className="text-emerald-700">{kpis.goldReceivable.toFixed(1)}g</span> /{' '}
                <span className="text-rose-700">{kpis.goldPayable.toFixed(1)}g</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Inventory Valuation Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div
          onClick={() => setActiveTab('jewellery')}
          className="cursor-pointer bg-white/[0.55] backdrop-blur-xl hover:border-white/90 transition-all rounded-2xl p-5 border border-white/60 shadow-[0_8px_32px_rgba(31,38,135,0.12)] flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">Finished Jewellery Stock</span>
            <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-1">
              {fmtAED(kpis.jewelleryStockAED)}
            </div>
            <div className="text-xs text-amber-700 font-medium mt-1">
              Fine Gold Content: {fmtGrams(kpis.jewelleryFineGrams)}
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-400/20 text-amber-600 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>

        <div
          onClick={() => setActiveTab('diamonds')}
          className="cursor-pointer bg-white/[0.55] backdrop-blur-xl hover:border-white/90 transition-all rounded-2xl p-5 border border-white/60 shadow-[0_8px_32px_rgba(31,38,135,0.12)] flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">Loose Diamond & GIA Vault</span>
            <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-1">
              {fmtAED(kpis.diamondStockAED)}
            </div>
            <div className="text-xs text-slate-600 font-medium mt-1">
              {appState.diamondStock.filter((d) => d.status !== 'Sold').reduce((a, b) => a + b.carats, 0).toFixed(2)} Total Carats Available
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-sky-400/20 text-sky-600 flex items-center justify-center">
            <Gem className="w-5 h-5" />
          </div>
        </div>

        <div
          onClick={() => setActiveTab('scrap')}
          className="cursor-pointer bg-white/[0.55] backdrop-blur-xl hover:border-white/90 transition-all rounded-2xl p-5 border border-white/60 shadow-[0_8px_32px_rgba(31,38,135,0.12)] flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">Scrap & Meltable Vault</span>
            <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-1">
              {fmtGrams(kpis.scrapFineGrams)} <span className="text-xs font-sans font-normal text-slate-600">24K eq.</span>
            </div>
            <div className="text-xs text-amber-700 font-medium mt-1">
              Est. Bullion Value: {fmtAED(kpis.scrapFineGrams * rates['24K'])}
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-orange-400/20 text-orange-600 flex items-center justify-center">
            <Flame className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Recent Daybook Register Feed & Counterparty Exposure Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Daybook Register Feed */}
        <div className="xl:col-span-2 bg-white/[0.55] backdrop-blur-xl rounded-2xl border border-white/60 shadow-[0_8px_32px_rgba(31,38,135,0.12)] overflow-hidden">
          <div className="px-6 py-4 border-b border-white/40 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">Recent Daybook Register Entries</h3>
              <p className="text-xs text-slate-600">Latest sales, purchases, receipts, payments & expenses</p>
            </div>
            <button
              onClick={() => setActiveTab('daybook')}
              className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1"
            >
              Open Full 14-Column Sheet <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="divide-y divide-white/30">
            {[...enrichedDaybookRows].reverse().slice(0, 6).map((row) => {
              const badge =
                row.creditSale > 0
                  ? { label: 'CREDIT SALE', amt: row.creditSale, cls: 'bg-blue-400/20 text-blue-700 border-blue-400/[0.35]' }
                  : row.cashSale > 0
                  ? { label: 'CASH SALE', amt: row.cashSale, cls: 'bg-emerald-400/20 text-emerald-700 border-emerald-400/[0.35]' }
                  : row.creditPurchase > 0
                  ? { label: 'CREDIT PURCHASE', amt: row.creditPurchase, cls: 'bg-purple-400/20 text-purple-700 border-purple-400/[0.35]' }
                  : row.cashPurchase > 0
                  ? { label: 'CASH PURCHASE', amt: row.cashPurchase, cls: 'bg-amber-400/20 text-amber-800 border-amber-400/30' }
                  : row.cashReceived > 0
                  ? { label: 'CASH RECEIVED', amt: row.cashReceived, cls: 'bg-teal-400/20 text-teal-700 border-teal-400/[0.35]' }
                  : row.payment > 0
                  ? { label: 'PAYMENT', amt: row.payment, cls: 'bg-rose-400/20 text-rose-700 border-rose-400/[0.35]' }
                  : { label: 'EXPENSE', amt: row.expenses, cls: 'bg-white/40 text-slate-700 border-white/[0.55]' };

              return (
                <div key={row.id} className="p-4 sm:px-6 hover:bg-white/30 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-900/80 text-white">
                        {row.ref}
                      </span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/40 text-slate-600">
                        Folio: {row.folio}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${badge.cls}`}>
                        {badge.label}
                      </span>
                      <span className="text-xs text-slate-600">• {row.date}</span>
                    </div>
                    <p className="text-sm font-medium text-slate-800 mt-1">{row.particulars}</p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <div className="font-mono font-bold tabular-nums text-slate-900 text-sm">{fmtAED(badge.amt)}</div>
                    <div className="font-mono text-[11px] text-slate-600 mt-0.5">
                      Cash Bal: {fmtAED(row.cashInHand)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Key Party Dual-Unit Snapshot */}
        <div className="bg-white/[0.55] backdrop-blur-xl rounded-2xl border border-white/60 shadow-[0_8px_32px_rgba(31,38,135,0.12)] overflow-hidden">
          <div className="px-6 py-4 border-b border-white/40 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">Counterparty Positions</h3>
              <p className="text-xs text-slate-600">Dual AED & Fine Gold balances</p>
            </div>
            <button
              onClick={() => setActiveTab('ledgers')}
              className="text-xs font-semibold text-amber-700 hover:text-amber-800 flex items-center gap-1"
            >
              All Ledgers <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="divide-y divide-white/30">
            {appState.parties.map((p) => (
              <div key={p.id} className="p-4 hover:bg-white/25">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-slate-900">{p.name}</span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/40 text-slate-600 font-medium">
                    {p.type}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-2.5 pt-2 border-t border-white/40 text-xs">
                  <div>
                    <span className="text-slate-600 block">Money (AED)</span>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        p.moneyBalance > 0
                          ? 'text-emerald-700'
                          : p.moneyBalance < 0
                          ? 'text-rose-700'
                          : 'text-slate-600'
                      }`}
                    >
                      {p.moneyBalance > 0 ? '+' : ''}
                      {fmtAED(p.moneyBalance)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-600 block">Fine Gold (24K)</span>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        p.goldBalance > 0
                          ? 'text-emerald-700'
                          : p.goldBalance < 0
                          ? 'text-rose-700'
                          : 'text-slate-600'
                      }`}
                    >
                      {p.goldBalance > 0 ? '+' : ''}
                      {fmtGrams(p.goldBalance)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 2: 14-COLUMN EXCEL-STYLE DAYBOOK REGISTER (MATCHING SCREENSHOT)
// ============================================================================

function DaybookModule({
  appState,
  setAppState,
  rates,
  enrichedDaybookRows,
  daybookTotals,
  addDaybookEntry,
  deleteDaybookEntry,
  showToast
}) {
  // Column-specific Excel filter dropdown states
  const [openDropdownCol, setOpenDropdownCol] = useState(null);
  const [columnFilters, setColumnFilters] = useState({}); // { [colKey]: { mode: 'ALL' | 'NON_ZERO' | 'ZERO', text: '' } }
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [globalSearch, setGlobalSearch] = useState('');

  // Quick Entry Form Bar State
  const [txType, setTxType] = useState('CASH_SALE');
  const [entryDate, setEntryDate] = useState(getNowTimestamp().split(' ')[0]);
  const [particulars, setParticulars] = useState('');
  const [refCode, setRefCode] = useState('CSH-405');
  const [folioCode, setFolioCode] = useState('S-101');
  const [counterpartyId, setCounterpartyId] = useState('');
  const [amountAED, setAmountAED] = useState('');
  const [costAED, setCostAED] = useState('');
  const [purity, setPurity] = useState('22K');
  const [grossWeight, setGrossWeight] = useState('');

  const handleTxTypeChange = (nextType) => {
    setTxType(nextType);
    const rand = Math.floor(100 + Math.random() * 899);
    if (nextType === 'CREDIT_SALE') {
      setRefCode(`INV-${rand}`);
      setFolioCode('L-104');
    } else if (nextType === 'CASH_SALE') {
      setRefCode(`CSH-${rand}`);
      setFolioCode('S-101');
    } else if (nextType === 'CREDIT_PURCHASE') {
      setRefCode(`PUR-${rand}`);
      setFolioCode('L-201');
    } else if (nextType === 'CASH_PURCHASE') {
      setRefCode(`CPUR-${rand}`);
      setFolioCode('M-301');
    } else if (nextType === 'CASH_RECEIVED') {
      setRefCode(`RCP-${rand}`);
      setFolioCode('L-102');
    } else if (nextType === 'PAYMENT') {
      setRefCode(`PAY-${rand}`);
      setFolioCode('L-203');
    } else if (nextType === 'EXPENSES') {
      setRefCode(`EXP-${rand}`);
      setFolioCode('E-501');
    }
  };

  const handlePostQuickEntry = (e) => {
    e.preventDefault();
    const amt = parseFloat(amountAED) || 0;
    const costVal = parseFloat(costAED) || 0;
    if (amt <= 0) {
      showToast('Enter a valid AED amount for the Daybook row.', 'error');
      return;
    }

    const partyObj = appState.parties.find((p) => p.id === counterpartyId);
    const defaultLabel = partyObj
      ? `${partyObj.name} - ${txType.replace('_', ' ')}`
      : `${txType.replace('_', ' ')} Entry`;

    const payload = {
      date: entryDate,
      particulars: particulars.trim() || defaultLabel,
      ref: refCode,
      folio: folioCode,
      counterpartyId,
      purity,
      grossWeight: parseFloat(grossWeight) || 0,
      creditSale: txType === 'CREDIT_SALE' ? amt : 0,
      creditPurchase: txType === 'CREDIT_PURCHASE' ? amt : 0,
      cashPurchase: txType === 'CASH_PURCHASE' ? amt : 0,
      cashSale: txType === 'CASH_SALE' ? amt : 0,
      cashReceived: txType === 'CASH_RECEIVED' ? amt : 0,
      payment: txType === 'PAYMENT' ? amt : 0,
      cost: txType === 'CREDIT_SALE' || txType === 'CASH_SALE' || txType === 'CREDIT_PURCHASE' || txType === 'CASH_PURCHASE' ? costVal : 0,
      expenses: txType === 'EXPENSES' ? amt : 0
    };

    const ok = addDaybookEntry(payload);
    if (ok) {
      setParticulars('');
      setAmountAED('');
      setCostAED('');
      setGrossWeight('');
      handleTxTypeChange(txType);
    }
  };

  // Filtered & Sorted Rows according to Excel-style column dropdowns
  const displayedRows = useMemo(() => {
    let rows = [...enrichedDaybookRows];

    if (globalSearch.trim()) {
      const q = globalSearch.toLowerCase();
      rows = rows.filter(
        (r) =>
          r.date.toLowerCase().includes(q) ||
          r.particulars.toLowerCase().includes(q) ||
          r.ref.toLowerCase().includes(q) ||
          r.folio.toLowerCase().includes(q)
      );
    }

    Object.entries(columnFilters).forEach(([colKey, filterCfg]) => {
      if (!filterCfg) return;
      if (filterCfg.mode === 'NON_ZERO') {
        rows = rows.filter((r) => (Number(r[colKey]) || 0) !== 0);
      } else if (filterCfg.mode === 'ZERO') {
        rows = rows.filter((r) => (Number(r[colKey]) || 0) === 0);
      }
      if (filterCfg.text && filterCfg.text.trim() !== '') {
        const t = filterCfg.text.toLowerCase();
        rows = rows.filter((r) => String(r[colKey] ?? '').toLowerCase().includes(t));
      }
    });

    if (sortConfig.key) {
      rows.sort((a, b) => {
        const valA = a[sortConfig.key];
        const valB = b[sortConfig.key];
        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortConfig.direction === 'asc' ? valA - valB : valB - valA;
        }
        return sortConfig.direction === 'asc'
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      });
    }

    return rows;
  }, [enrichedDaybookRows, globalSearch, columnFilters, sortConfig]);

  const activeFilterCount = Object.values(columnFilters).filter(
    (f) => f && (f.mode !== 'ALL' || (f.text && f.text.trim() !== ''))
  ).length;

  const clearAllFilters = () => {
    setColumnFilters({});
    setSortConfig({ key: null, direction: 'asc' });
    setGlobalSearch('');
    setOpenDropdownCol(null);
  };

  const handleExportCSV = () => {
    const headers = DAYBOOK_COLUMNS.map((c) => c.label).join(',');
    const csvRows = displayedRows.map((r) =>
      [
        r.date,
        `"${r.particulars.replace(/"/g, '""')}"`,
        r.ref,
        r.folio,
        r.creditSale.toFixed(2),
        r.creditPurchase.toFixed(2),
        r.cashPurchase.toFixed(2),
        r.cashSale.toFixed(2),
        r.cashReceived.toFixed(2),
        r.payment.toFixed(2),
        r.cashInHand.toFixed(2),
        r.cost.toFixed(2),
        r.profit.toFixed(2),
        r.expenses.toFixed(2)
      ].join(',')
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...csvRows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `AurumVault_Daybook_${getNowTimestamp().split(' ')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported 14-Column Daybook register to CSV.', 'success');
  };

  const formatCellMoney = (val) => {
    const num = Number(val) || 0;
    if (num === 0) return '-';
    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <div className="space-y-5">
      {/* Page Title & Action Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Daily Daybook Register (14-Column Sheet)</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Spreadsheet-grade daily register with column filter dropdowns, running Cash in Hand, Cost, Profit, and Party Ledger sync.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Opening Cash in Hand Editor */}
          <div className="flex items-center gap-2 bg-white/[0.55] backdrop-blur-xl px-3.5 py-2 rounded-xl border border-white/[0.55] shadow-[0_2px_10px_rgba(31,38,135,0.10)]">
            <span className="text-xs font-bold uppercase text-slate-600">Opening Cash:</span>
            <input
              type="number"
              step="100"
              value={appState.openingCashInHand}
              onChange={(e) =>
                setAppState((prev) => ({
                  ...prev,
                  openingCashInHand: parseFloat(e.target.value) || 0
                }))
              }
              className="w-28 text-right font-mono font-bold text-sm text-indigo-600 border-b border-white/[0.45] focus:border-indigo-400/70 outline-none"
            />
          </div>

          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white text-xs font-semibold shadow-[0_6px_22px_rgba(31,38,135,0.12)] transition-colors"
          >
            <Download className="w-4 h-4" />
            Export Excel CSV
          </button>
        </div>
      </div>

      {/* Quick Transaction Entry Ribbon */}
      <form
        onSubmit={handlePostQuickEntry}
        className="bg-white/[0.55] backdrop-blur-xl rounded-2xl border border-white/60 shadow-[0_8px_32px_rgba(31,38,135,0.12)] p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/40">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1.5">
            <Plus className="w-4 h-4" />
            New Daybook Row Entry (Auto-Routes to Column & Syncs Party Ledger)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'CASH_SALE', label: 'Cash Sale', activeCls: 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white' },
              { id: 'CREDIT_SALE', label: 'Credit Sale', activeCls: 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white' },
              { id: 'CASH_PURCHASE', label: 'Cash Purchase', activeCls: 'bg-gradient-to-r from-amber-400 to-orange-500 text-white' },
              { id: 'CREDIT_PURCHASE', label: 'Credit Purchase', activeCls: 'bg-gradient-to-r from-purple-500 to-fuchsia-500 text-white' },
              { id: 'CASH_RECEIVED', label: 'Cash Received', activeCls: 'bg-gradient-to-r from-teal-400 to-cyan-500 text-white' },
              { id: 'PAYMENT', label: 'Payment', activeCls: 'bg-gradient-to-r from-rose-500 to-pink-500 text-white' },
              { id: 'EXPENSES', label: 'Expenses', activeCls: 'bg-white/10 text-white' }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleTxTypeChange(t.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  txType === t.id ? t.activeCls : 'bg-white/40 text-slate-600 hover:bg-white/60'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">DATE</label>
            <input
              type="date"
              required
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-white/[0.45] text-xs font-mono"
            />
          </div>

          <div className="lg:col-span-3">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">PARTICULARS (Item / Description)</label>
            <input
              type="text"
              required
              placeholder="e.g., 22K Bridal Set Sale or Bullion Purchase..."
              value={particulars}
              onChange={(e) => setParticulars(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-xs"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">PARTY LEDGER (Optional)</label>
            <select
              value={counterpartyId}
              onChange={(e) => setCounterpartyId(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-white/[0.45] text-xs bg-white/[0.55] backdrop-blur-xl"
            >
              <option value="">-- Walk-in / Cash --</option>
              {appState.parties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-1">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">REF</label>
            <input
              type="text"
              required
              value={refCode}
              onChange={(e) => setRefCode(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-white/[0.45] text-xs font-mono text-center"
            />
          </div>

          <div className="lg:col-span-1">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">FOLIO</label>
            <input
              type="text"
              required
              value={folioCode}
              onChange={(e) => setFolioCode(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-white/[0.45] text-xs font-mono text-center"
            />
          </div>

          <div className="lg:col-span-1">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">AMOUNT (AED)</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="0.00"
              value={amountAED}
              onChange={(e) => setAmountAED(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-white/[0.45] text-xs font-mono font-bold text-right"
            />
          </div>

          {(txType === 'CASH_SALE' || txType === 'CREDIT_SALE') ? (
            <div className="lg:col-span-1">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">COST (AED)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={costAED}
                onChange={(e) => setCostAED(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-white/[0.45] text-xs font-mono text-right"
              />
            </div>
          ) : (
            <div className="lg:col-span-1">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">GOLD (g)</label>
              <input
                type="number"
                step="0.001"
                min="0"
                placeholder="0.000"
                value={grossWeight}
                onChange={(e) => setGrossWeight(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-white/[0.45] text-xs font-mono text-right"
              />
            </div>
          )}

          <div className="lg:col-span-1">
            <button
              type="submit"
              className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400 text-white text-xs font-bold shadow-[0_8px_32px_rgba(31,38,135,0.12)] transition-colors"
            >
              Add Row
            </button>
          </div>
        </div>
      </form>

      {/* Search & Filter Reset Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/[0.55] backdrop-blur-xl px-4 py-2.5 rounded-xl border border-white/60">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Quick filter across Date, Particulars, Ref, Folio..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-white/[0.55] text-xs outline-none focus:border-indigo-400/70"
          />
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-slate-600">
            Showing <strong className="text-slate-900">{displayedRows.length}</strong> of {enrichedDaybookRows.length} rows
          </span>
          {(activeFilterCount > 0 || sortConfig.key || globalSearch) && (
            <button
              onClick={clearAllFilters}
              className="px-2.5 py-1 rounded-lg bg-rose-400/20 text-rose-700 font-semibold border border-rose-400/[0.35] hover:bg-rose-300/30"
            >
              Clear Filters ({activeFilterCount + (sortConfig.key ? 1 : 0)})
            </button>
          )}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* ROYAL BLUE HEADER 14-COLUMN EXCEL DAYBOOK SHEET (MATCHING IMAGE)     */}
      {/* ==================================================================== */}
      <div className="bg-white/[0.55] backdrop-blur-xl rounded-xl border-2 border-white/40 shadow-[0_12px_36px_rgba(31,38,135,0.16)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-indigo-500/75 text-white select-none">
                {DAYBOOK_COLUMNS.map((col, colIdx) => {
                  const hasFilter =
                    columnFilters[col.key] &&
                    (columnFilters[col.key].mode !== 'ALL' || columnFilters[col.key].text);
                  const isDropdownOpen = openDropdownCol === col.key;

                  return (
                    <th
                      key={col.key}
                      className={`relative border border-white/40 px-2.5 py-3.5 font-extrabold tracking-wide text-[11px] ${col.width} align-middle`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="underline decoration-white/80 decoration-1 underline-offset-2 mx-auto">
                          {col.label}
                        </span>

                        {/* Excel-Style White Square Filter Dropdown Trigger Button (▼) */}
                        <button
                          type="button"
                          onClick={() => setOpenDropdownCol(isDropdownOpen ? null : col.key)}
                          title={`Filter & Sort ${col.label}`}
                          className={`w-4 h-4 rounded-[2px] flex items-center justify-center border shadow-[0_2px_10px_rgba(31,38,135,0.10)] shrink-0 transition-colors ${
                            hasFilter
                              ? 'bg-white/75 border-white/90 text-indigo-700'
                              : 'bg-white/60 border-white/80 text-slate-700 hover:bg-white'
                          }`}
                        >
                          <span className="text-[8px] leading-none">▼</span>
                        </button>
                      </div>

                      {/* Excel Column Filter & Sort Popover */}
                      {isDropdownOpen && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className={`absolute ${colIdx < 2 ? 'left-0' : 'right-0'} top-full mt-1 w-56 bg-white/80 backdrop-blur-2xl rounded-xl shadow-[0_20px_60px_rgba(31,38,135,0.25)] border border-white/70 z-40 p-3 text-left font-normal text-slate-800`}
                        >
                          <div className="text-[11px] font-bold uppercase text-slate-600 mb-2 pb-1 border-b border-white/40 flex items-center justify-between">
                            <span>{col.label} Options</span>
                            <button
                              type="button"
                              onClick={() => setOpenDropdownCol(null)}
                              className="text-slate-600 hover:text-slate-700"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="space-y-1 mb-2.5">
                            <button
                              type="button"
                              onClick={() => {
                                setSortConfig({ key: col.key, direction: 'asc' });
                                setOpenDropdownCol(null);
                              }}
                              className="w-full text-left px-2 py-1.5 rounded hover:bg-blue-300/25 text-xs flex items-center gap-2"
                            >
                              <ArrowUpDown className="w-3.5 h-3.5 text-indigo-600" />
                              Sort Ascending (A→Z / 0→9)
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSortConfig({ key: col.key, direction: 'desc' });
                                setOpenDropdownCol(null);
                              }}
                              className="w-full text-left px-2 py-1.5 rounded hover:bg-blue-300/25 text-xs flex items-center gap-2"
                            >
                              <ArrowUpDown className="w-3.5 h-3.5 text-indigo-600" />
                              Sort Descending (Z→A / 9→0)
                            </button>
                          </div>

                          {col.isNumeric && (
                            <div className="mb-2.5 pt-2 border-t border-white/40 space-y-1">
                              <span className="text-[10px] font-bold uppercase text-slate-600 block">Value Filter</span>
                              {[
                                { id: 'ALL', label: 'Show All Rows' },
                                { id: 'NON_ZERO', label: 'Non-Zero Entries Only' },
                                { id: 'ZERO', label: 'Blank / Zero Only' }
                              ].map((opt) => (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => {
                                    setColumnFilters((prev) => ({
                                      ...prev,
                                      [col.key]: { ...(prev[col.key] || {}), mode: opt.id }
                                    }));
                                    setOpenDropdownCol(null);
                                  }}
                                  className={`w-full text-left px-2 py-1 rounded text-xs ${
                                    (columnFilters[col.key]?.mode || 'ALL') === opt.id
                                      ? 'bg-indigo-500/80 text-white font-semibold'
                                      : 'hover:bg-white/50'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          )}

                          <div className="pt-2 border-t border-white/40">
                            <input
                              type="text"
                              placeholder={`Filter ${col.label}...`}
                              value={columnFilters[col.key]?.text || ''}
                              onChange={(e) =>
                                setColumnFilters((prev) => ({
                                  ...prev,
                                  [col.key]: { ...(prev[col.key] || { mode: 'ALL' }), text: e.target.value }
                                }))
                              }
                              className="w-full px-2 py-1 rounded border border-white/[0.45] text-xs"
                            />
                          </div>
                        </div>
                      )}
                    </th>
                  );
                })}
                <th className="border border-white/30 bg-indigo-500/75 px-2 py-3.5 text-center text-[10px] font-bold text-white w-10">
                  DEL
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/30">
              {/* Opening Balance Carry-Forward Row */}
              <tr className="bg-indigo-400/25 font-semibold text-slate-700">
                <td className="border border-white/[0.45] px-2.5 py-2 font-mono text-[11px]">OPENING</td>
                <td className="border border-white/[0.45] px-3 py-2 italic text-slate-600">
                  Opening Cash in Hand Balance Brought Forward (Deira Showroom Vault)
                </td>
                <td className="border border-white/[0.45] px-2 py-2 text-center font-mono text-slate-600">B/F</td>
                <td className="border border-white/[0.45] px-2 py-2 text-center font-mono text-slate-600">CASH</td>
                <td className="border border-white/[0.45] px-2.5 py-2 text-right font-mono text-slate-600">-</td>
                <td className="border border-white/[0.45] px-2.5 py-2 text-right font-mono text-slate-600">-</td>
                <td className="border border-white/[0.45] px-2.5 py-2 text-right font-mono text-slate-600">-</td>
                <td className="border border-white/[0.45] px-2.5 py-2 text-right font-mono text-slate-600">-</td>
                <td className="border border-white/[0.45] px-2.5 py-2 text-right font-mono text-slate-600">-</td>
                <td className="border border-white/[0.45] px-2.5 py-2 text-right font-mono text-slate-600">-</td>
                <td className="border border-white/[0.45] px-2.5 py-2 text-right font-mono font-bold text-indigo-700 bg-blue-400/25">
                  {Number(appState.openingCashInHand).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td className="border border-white/[0.45] px-2.5 py-2 text-right font-mono text-slate-600">-</td>
                <td className="border border-white/[0.45] px-2.5 py-2 text-right font-mono text-slate-600">-</td>
                <td className="border border-white/[0.45] px-2.5 py-2 text-right font-mono text-slate-600">-</td>
                <td className="border border-white/[0.45] px-2 py-2"></td>
              </tr>

              {/* Chronological Daybook Data Rows */}
              {displayedRows.map((row, idx) => (
                <tr
                  key={row.id}
                  className={`${idx % 2 === 0 ? 'bg-white/25' : 'bg-white/5'} hover:bg-white/[0.35] transition-colors`}
                >
                  <td className="border border-white/[0.45] px-2.5 py-2 font-mono text-[11px] text-slate-700 whitespace-nowrap">
                    {row.date}
                  </td>
                  <td className="border border-white/[0.45] px-3 py-2 text-slate-900 font-medium">
                    <div className="flex items-center justify-between gap-2">
                      <span>{row.particulars}</span>
                      {row.purity && row.purity !== 'NONE' && row.grossWeight > 0 && (
                        <span className="shrink-0 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-400/25 text-amber-900 border border-amber-300/40">
                          {row.purity} • {row.grossWeight.toFixed(2)}g
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="border border-white/[0.45] px-2 py-2 text-center font-mono font-semibold text-slate-700">
                    {row.ref}
                  </td>
                  <td className="border border-white/[0.45] px-2 py-2 text-center font-mono text-slate-600">
                    {row.folio}
                  </td>
                  <td className="border border-white/[0.45] px-2.5 py-2 text-right font-mono tabular-nums text-blue-800 font-semibold">
                    {formatCellMoney(row.creditSale)}
                  </td>
                  <td className="border border-white/[0.45] px-2.5 py-2 text-right font-mono tabular-nums text-purple-800 font-semibold">
                    {formatCellMoney(row.creditPurchase)}
                  </td>
                  <td className="border border-white/[0.45] px-2.5 py-2 text-right font-mono tabular-nums text-amber-800 font-semibold">
                    {formatCellMoney(row.cashPurchase)}
                  </td>
                  <td className="border border-white/[0.45] px-2.5 py-2 text-right font-mono tabular-nums text-emerald-700 font-semibold">
                    {formatCellMoney(row.cashSale)}
                  </td>
                  <td className="border border-white/[0.45] px-2.5 py-2 text-right font-mono tabular-nums text-teal-700 font-semibold">
                    {formatCellMoney(row.cashReceived)}
                  </td>
                  <td className="border border-white/[0.45] px-2.5 py-2 text-right font-mono tabular-nums text-rose-700 font-semibold">
                    {formatCellMoney(row.payment)}
                  </td>
                  <td className="border border-white/[0.45] px-2.5 py-2 text-right font-mono tabular-nums font-bold text-slate-900 bg-blue-400/20">
                    {row.cashInHand.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="border border-white/[0.45] px-2.5 py-2 text-right font-mono tabular-nums text-slate-600">
                    {formatCellMoney(row.cost)}
                  </td>
                  <td
                    className={`border border-white/[0.45] px-2.5 py-2 text-right font-mono tabular-nums font-bold ${
                      row.profit > 0 ? 'text-emerald-700' : row.profit < 0 ? 'text-rose-700' : 'text-slate-600'
                    }`}
                  >
                    {formatCellMoney(row.profit)}
                  </td>
                  <td className="border border-white/[0.45] px-2.5 py-2 text-right font-mono tabular-nums text-rose-700">
                    {formatCellMoney(row.expenses)}
                  </td>
                  <td className="border border-white/[0.45] px-1.5 py-2 text-center">
                    <button
                      type="button"
                      onClick={() => deleteDaybookEntry(row.id)}
                      title="Delete Daybook Row"
                      className="text-slate-600 hover:text-rose-600 p-1 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>

            {/* Excel Column Totals Footer Row */}
            <tfoot>
              <tr className="bg-white/40 font-extrabold text-slate-900 border-t-2 border-white/60">
                <td colSpan={4} className="border border-white/40 px-3 py-3 text-right uppercase tracking-wider text-[11px]">
                  TOTALS (AED)
                </td>
                <td className="border border-white/40 px-2.5 py-3 text-right font-mono tabular-nums text-blue-900">
                  {daybookTotals.creditSale.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td className="border border-white/40 px-2.5 py-3 text-right font-mono tabular-nums text-purple-900">
                  {daybookTotals.creditPurchase.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td className="border border-white/40 px-2.5 py-3 text-right font-mono tabular-nums text-amber-900">
                  {daybookTotals.cashPurchase.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td className="border border-white/40 px-2.5 py-3 text-right font-mono tabular-nums text-emerald-900">
                  {daybookTotals.cashSale.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td className="border border-white/40 px-2.5 py-3 text-right font-mono tabular-nums text-teal-900">
                  {daybookTotals.cashReceived.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td className="border border-white/40 px-2.5 py-3 text-right font-mono tabular-nums text-rose-900">
                  {daybookTotals.payment.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td className="border border-white/40 px-2.5 py-3 text-right font-mono tabular-nums bg-indigo-300/40 text-slate-900">
                  {daybookTotals.cashInHand.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td className="border border-white/40 px-2.5 py-3 text-right font-mono tabular-nums">
                  {daybookTotals.cost.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td className="border border-white/40 px-2.5 py-3 text-right font-mono tabular-nums text-emerald-900">
                  {daybookTotals.profit.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td className="border border-white/40 px-2.5 py-3 text-right font-mono tabular-nums text-rose-900">
                  {daybookTotals.expenses.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td className="border border-white/40 px-2 py-3"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 3: DUAL-UNIT LEDGERS (MONEY & GOLD RECEIVABLE / PAYABLE)
// ============================================================================

function LedgersModule({ appState, setAppState, rates, enrichedDaybookRows, addDaybookEntry, showToast }) {
  const [selectedPartyId, setSelectedPartyId] = useState(null);
  const [addPartyOpen, setAddPartyOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState('ALL');

  // New Party Form
  const [newParty, setNewParty] = useState({
    name: '',
    type: 'Retail/VIP Customer',
    phone: '',
    trn: '',
    notes: ''
  });

  // Quick Settlement Form inside Statement Drawer
  const [settleMode, setSettleMode] = useState('MONEY_RECEIPT'); // MONEY_RECEIPT, MONEY_PAYMENT, GOLD_RECEIPT, GOLD_ISSUE
  const [settleAmountAED, setSettleAmountAED] = useState('');
  const [settlePurity, setSettlePurity] = useState('24K');
  const [settleGrossGrams, setSettleGrossGrams] = useState('');

  const selectedParty = useMemo(
    () => appState.parties.find((p) => p.id === selectedPartyId) || null,
    [appState.parties, selectedPartyId]
  );

  // Extract Daybook Register rows linked to selected party
  const partyStatement = useMemo(() => {
    if (!selectedParty) return [];
    return enrichedDaybookRows.filter((row) => row.counterpartyId === selectedParty.id);
  }, [enrichedDaybookRows, selectedParty]);

  const handleAddParty = (e) => {
    e.preventDefault();
    if (!newParty.name.trim()) return;
    const created = {
      id: `PTY-00${appState.parties.length + 1}`,
      name: newParty.name.trim(),
      type: newParty.type,
      phone: newParty.phone || '+971 50 000 0000',
      trn: newParty.trn,
      moneyBalance: 0,
      goldBalance: 0,
      notes: newParty.notes
    };
    setAppState((prev) => ({
      ...prev,
      parties: [...prev.parties, created]
    }));
    setNewParty({ name: '', type: 'Retail/VIP Customer', phone: '', trn: '', notes: '' });
    setAddPartyOpen(false);
    showToast(`Added counterparty ledger for ${created.name}.`, 'success');
  };

  const handleQuickSettlement = (e) => {
    e.preventDefault();
    if (!selectedParty) return;

    if (settleMode === 'MONEY_RECEIPT' || settleMode === 'MONEY_PAYMENT') {
      const amt = parseFloat(settleAmountAED);
      if (!amt || amt <= 0) {
        showToast('Enter a valid AED amount.', 'error');
        return;
      }
      const isReceipt = settleMode === 'MONEY_RECEIPT';
      addDaybookEntry({
        particulars: `${selectedParty.name} - ${isReceipt ? 'Cash Received Against Account' : 'Payment Made Against Account'}`,
        ref: isReceipt ? `RCP-${Math.floor(10 + Math.random() * 89)}` : `PAY-${Math.floor(10 + Math.random() * 89)}`,
        folio: selectedParty.id,
        counterpartyId: selectedParty.id,
        cashReceived: isReceipt ? amt : 0,
        payment: !isReceipt ? amt : 0
      });
      setSettleAmountAED('');
    } else {
      const gross = parseFloat(settleGrossGrams);
      if (!gross || gross <= 0) {
        showToast('Enter valid gold weight in grams.', 'error');
        return;
      }
      const isReceipt = settleMode === 'GOLD_RECEIPT';
      addDaybookEntry({
        particulars: `${selectedParty.name} - Physical Gold ${isReceipt ? 'Received' : 'Issued'} (${gross}g ${settlePurity})`,
        ref: `AU-${Math.floor(100 + Math.random() * 899)}`,
        folio: selectedParty.id,
        counterpartyId: selectedParty.id,
        purity: settlePurity,
        grossWeight: gross,
        metalDirection: isReceipt ? 'RECEIVE' : 'ISSUE'
      });
      setSettleGrossGrams('');
    }
  };

  const filteredParties = appState.parties.filter(
    (p) => typeFilter === 'ALL' || p.type === typeFilter
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Dual-Unit Party Ledgers (Money & Gold)</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Simultaneous tracking of AED Receivable/Payable and 24K Fine Gold Receivable/Payable synced with the Daybook Register.
          </p>
        </div>
        <button
          onClick={() => setAddPartyOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/80 hover:bg-white/[0.15] text-white text-sm font-semibold shadow-[0_6px_22px_rgba(31,38,135,0.12)]"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          Add Counterparty Ledger
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {['ALL', 'Retail/VIP Customer', 'Bullion Supplier', 'Goldsmith Workshop', 'Wholesale Buyer', 'Refinery Partner'].map(
          (t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                typeFilter === t
                  ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-[0_8px_32px_rgba(31,38,135,0.12)]'
                  : 'bg-white/60 text-slate-700 border border-white/70 hover:bg-white/[0.85]'
              }`}
            >
              {t}
            </button>
          )
        )}
      </div>

      {/* Counterparty Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredParties.map((party) => {
          const moneyStatus =
            party.moneyBalance > 0
              ? { label: 'Receivable', color: 'text-emerald-700 bg-emerald-400/20 border-emerald-400/[0.35]' }
              : party.moneyBalance < 0
              ? { label: 'Payable', color: 'text-rose-700 bg-rose-400/20 border-rose-400/[0.35]' }
              : { label: 'Settled', color: 'text-slate-600 bg-white/40 border-white/[0.55]' };

          const goldStatus =
            party.goldBalance > 0
              ? { label: 'Gold Receivable', color: 'text-emerald-700 bg-emerald-400/20 border-emerald-400/[0.35]' }
              : party.goldBalance < 0
              ? { label: 'Gold Payable', color: 'text-rose-700 bg-rose-400/20 border-rose-400/[0.35]' }
              : { label: 'Zero Metal', color: 'text-slate-600 bg-white/40 border-white/[0.55]' };

          return (
            <div
              key={party.id}
              className="bg-white/[0.55] backdrop-blur-xl rounded-2xl border border-white/60 shadow-[0_8px_32px_rgba(31,38,135,0.12)] hover:border-white/90 transition-all flex flex-col justify-between overflow-hidden"
            >
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono text-slate-600">{party.id}</span>
                    <h3 className="font-bold text-base text-slate-900 mt-0.5">{party.name}</h3>
                    <p className="text-xs text-slate-600 mt-0.5">{party.phone}</p>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white/40 text-slate-700">
                    {party.type}
                  </span>
                </div>

                {party.notes && (
                  <p className="text-xs text-slate-600 mt-3 bg-white/25 p-2.5 rounded-lg border border-white/40">
                    {party.notes}
                  </p>
                )}

                {/* Dual-Unit Balances */}
                <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-white/40">
                  <div className="p-3 rounded-xl bg-white/20 border border-white/50">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold uppercase text-slate-600">Money Ledger</span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${moneyStatus.color}`}>
                        {moneyStatus.label}
                      </span>
                    </div>
                    <div className="font-mono font-bold text-sm tabular-nums text-slate-900">
                      {fmtAED(Math.abs(party.moneyBalance))}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-400/20 border border-amber-400/25">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold uppercase text-amber-800/70">Metal Ledger</span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${goldStatus.color}`}>
                        {goldStatus.label}
                      </span>
                    </div>
                    <div className="font-mono font-bold text-sm tabular-nums text-amber-900">
                      {fmtGrams(Math.abs(party.goldBalance))}
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedPartyId(party.id)}
                className="w-full py-3 px-5 bg-white/25 hover:bg-white/50 hover:text-indigo-700 border-t border-white/[0.55] text-xs font-semibold text-slate-700 flex items-center justify-between transition-colors"
              >
                <span>Open Statement & Post Settlement</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Add Counterparty Modal */}
      {addPartyOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/[0.35] backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white/[0.72] backdrop-blur-2xl rounded-2xl max-w-md w-full p-6 shadow-[0_20px_60px_rgba(31,38,135,0.22)] border border-white/[0.55]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg text-slate-900">New Dual-Unit Party Ledger</h3>
              <button onClick={() => setAddPartyOpen(false)} className="text-slate-600 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddParty} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Party / Company Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Al Qasimi Jewellery Trading"
                  value={newParty.name}
                  onChange={(e) => setNewParty({ ...newParty, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Ledger Category</label>
                  <select
                    value={newParty.type}
                    onChange={(e) => setNewParty({ ...newParty, type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm bg-white/[0.55] backdrop-blur-xl"
                  >
                    <option>Retail/VIP Customer</option>
                    <option>Bullion Supplier</option>
                    <option>Goldsmith Workshop</option>
                    <option>Wholesale Buyer</option>
                    <option>Refinery Partner</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+971 50 ..."
                    value={newParty.phone}
                    onChange={(e) => setNewParty({ ...newParty, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">UAE TRN (Optional)</label>
                <input
                  type="text"
                  placeholder="15-digit Tax Registration Number"
                  value={newParty.trn}
                  onChange={(e) => setNewParty({ ...newParty, trn: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Notes</label>
                <input
                  type="text"
                  placeholder="Credit terms, gold purity preferences..."
                  value={newParty.notes}
                  onChange={(e) => setNewParty({ ...newParty, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setAddPartyOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm text-slate-600 hover:bg-white/50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-amber-400 to-orange-500 text-white hover:from-amber-300 hover:to-orange-400"
                >
                  Create Ledger
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Statement of Account & Quick Settlement Drawer/Modal */}
      {selectedParty && (
        <div className="fixed inset-0 z-50 bg-slate-900/[0.35] backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white/[0.72] backdrop-blur-2xl rounded-2xl max-w-4xl w-full shadow-[0_20px_60px_rgba(31,38,135,0.22)] border border-white/[0.55] my-8 overflow-hidden">
            <div className="bg-slate-900/60 backdrop-blur-2xl text-white px-6 py-4 flex items-center justify-between border-b border-white/10">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-lg">{selectedParty.name}</h3>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-white/[0.15] border border-white/20 text-amber-200">
                    {selectedParty.type}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Statement of Account • {selectedParty.phone} {selectedParty.trn ? `• TRN: ${selectedParty.trn}` : ''}
                </p>
              </div>
              <button
                onClick={() => setSelectedPartyId(null)}
                className="p-1.5 rounded-lg bg-white/10 border border-white/[0.15] text-slate-200 hover:bg-white/20 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Current Dual Balances Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white/25 border border-white/[0.55] flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold uppercase text-slate-600">Net Money Balance (AED)</span>
                    <div
                      className={`text-xl font-bold font-mono mt-1 ${
                        selectedParty.moneyBalance >= 0 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {selectedParty.moneyBalance >= 0
                        ? `${fmtAED(selectedParty.moneyBalance)} Receivable`
                        : `${fmtAED(Math.abs(selectedParty.moneyBalance))} Payable`}
                    </div>
                  </div>
                  <Coins className="w-7 h-7 text-slate-600" />
                </div>

                <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-400/30 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold uppercase text-amber-800">Net Fine Gold Balance (24K)</span>
                    <div
                      className={`text-xl font-bold font-mono mt-1 ${
                        selectedParty.goldBalance >= 0 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {selectedParty.goldBalance >= 0
                        ? `${fmtGrams(selectedParty.goldBalance)} Receivable`
                        : `${fmtGrams(Math.abs(selectedParty.goldBalance))} Payable`}
                    </div>
                  </div>
                  <Scale className="w-7 h-7 text-amber-600" />
                </div>
              </div>

              {/* Quick Metal / Cash Settlement Poster */}
              <form
                onSubmit={handleQuickSettlement}
                className="bg-white/25 p-4 rounded-xl border border-white/[0.55] space-y-3"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Post Direct Cash or Metal Settlement (Auto-Posts to Daybook Register)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Settlement Type</label>
                    <select
                      value={settleMode}
                      onChange={(e) => setSettleMode(e.target.value)}
                      className="w-full p-2 rounded-lg border border-white/[0.45] bg-white/[0.55] backdrop-blur-xl text-xs font-semibold"
                    >
                      <option value="MONEY_RECEIPT">Cash Received (AED)</option>
                      <option value="MONEY_PAYMENT">Payment Made (AED)</option>
                      <option value="GOLD_RECEIPT">Receive Physical Gold (g)</option>
                      <option value="GOLD_ISSUE">Issue Physical Gold (g)</option>
                    </select>
                  </div>

                  {settleMode === 'MONEY_RECEIPT' || settleMode === 'MONEY_PAYMENT' ? (
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Amount (AED)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="1"
                        required
                        placeholder="0.00"
                        value={settleAmountAED}
                        onChange={(e) => setSettleAmountAED(e.target.value)}
                        className="w-full p-2 rounded-lg border border-white/[0.45] text-xs font-mono text-right"
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Purity</label>
                        <select
                          value={settlePurity}
                          onChange={(e) => setSettlePurity(e.target.value)}
                          className="w-full p-2 rounded-lg border border-white/[0.45] bg-white/[0.55] backdrop-blur-xl text-xs font-mono"
                        >
                          <option value="24K">24K</option>
                          <option value="22K">22K</option>
                          <option value="18K">18K</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Gross (g)</label>
                        <input
                          type="number"
                          step="0.001"
                          min="0.01"
                          required
                          placeholder="0.000"
                          value={settleGrossGrams}
                          onChange={(e) => setSettleGrossGrams(e.target.value)}
                          className="w-full p-2 rounded-lg border border-white/[0.45] text-xs font-mono text-right"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full py-2 px-4 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400 text-white text-xs font-semibold shadow-[0_2px_10px_rgba(31,38,135,0.10)]"
                    >
                      Post to Daybook & Ledger
                    </button>
                  </div>
                </div>
              </form>

              {/* Statement Table */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  Linked Daybook Register Entries ({partyStatement.length})
                </h4>
                <div className="border border-white/[0.55] rounded-xl overflow-x-auto max-h-64">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-indigo-500/75 text-white uppercase">
                        <th className="py-2 px-3">Date</th>
                        <th className="py-2 px-3">Ref</th>
                        <th className="py-2 px-3">Particulars</th>
                        <th className="py-2 px-3 text-right">Fine Gold (g)</th>
                        <th className="py-2 px-3 text-right">Credit Sale / Pur</th>
                        <th className="py-2 px-3 text-right">Cash Rec / Pay</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/30">
                      {partyStatement.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-6 text-center text-slate-600">
                            No daybook register transactions linked to this party yet.
                          </td>
                        </tr>
                      ) : (
                        partyStatement.map((row) => (
                          <tr key={row.id} className="hover:bg-white/40">
                            <td className="py-2 px-3 font-mono text-slate-600">{row.date}</td>
                            <td className="py-2 px-3 font-mono font-semibold text-slate-800">{row.ref}</td>
                            <td className="py-2 px-3">{row.particulars}</td>
                            <td className="py-2 px-3 text-right font-mono text-amber-700 font-semibold">
                              {row.fineWeight > 0 ? row.fineWeight.toFixed(3) : '—'}
                            </td>
                            <td className="py-2 px-3 text-right font-mono">
                              {row.creditSale > 0
                                ? `+${fmtAED(row.creditSale)}`
                                : row.creditPurchase > 0
                                ? `-${fmtAED(row.creditPurchase)}`
                                : '—'}
                            </td>
                            <td className="py-2 px-3 text-right font-mono">
                              {row.cashReceived > 0
                                ? fmtAED(row.cashReceived)
                                : row.payment > 0
                                ? fmtAED(row.payment)
                                : '—'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODULE 4: STOCK JEWELLERY (FINISHED INVENTORY)
// ============================================================================

function JewelleryStockModule({ appState, setAppState, rates, addDaybookEntry, showToast }) {
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [newItem, setNewItem] = useState({
    name: '',
    category: 'Rings',
    karat: '22K',
    grossWeight: '',
    stoneWeight: '0',
    makingChargePerGram: '45',
    stoneValue: '0'
  });

  const computeTagMetrics = (item) => {
    const netWt = Math.max(0, (Number(item.grossWeight) || 0) - (Number(item.stoneWeight) || 0));
    const factor = PURITY_MAP[item.karat]?.factor || 0.75;
    const fineWt = +(netWt * factor).toFixed(3);
    const metalVal = fineWt * rates['24K'];
    const makingVal = netWt * (Number(item.makingChargePerGram) || 0);
    const totalValuation = +(metalVal + makingVal + (Number(item.stoneValue) || 0)).toFixed(2);
    const estCost = +(metalVal + (Number(item.stoneValue) || 0) * 0.75).toFixed(2);
    return { netWt: +netWt.toFixed(3), fineWt, totalValuation, estCost };
  };

  const handleAddJewellery = (e) => {
    e.preventDefault();
    const created = {
      id: `JW-${newItem.karat}-${Math.floor(600 + Math.random() * 399)}`,
      name: newItem.name,
      category: newItem.category,
      karat: newItem.karat,
      grossWeight: parseFloat(newItem.grossWeight) || 0,
      stoneWeight: parseFloat(newItem.stoneWeight) || 0,
      makingChargePerGram: parseFloat(newItem.makingChargePerGram) || 0,
      stoneValue: parseFloat(newItem.stoneValue) || 0,
      status: 'In Stock'
    };
    setAppState((prev) => ({
      ...prev,
      jewelleryStock: [created, ...prev.jewelleryStock]
    }));
    setAddModalOpen(false);
    setNewItem({
      name: '',
      category: 'Rings',
      karat: '22K',
      grossWeight: '',
      stoneWeight: '0',
      makingChargePerGram: '45',
      stoneValue: '0'
    });
    showToast(`Added tag ${created.id} (${created.name}) to showroom vault.`, 'success');
  };

  const handleQuickSellToDaybook = (item) => {
    const metrics = computeTagMetrics(item);

    const postedId = addDaybookEntry({
      particulars: `Cash Sale: ${item.name} (${item.karat}, Net ${metrics.netWt}g)`,
      ref: `CSH-${item.id.split('-').pop()}`,
      folio: 'S-101',
      purity: item.karat,
      grossWeight: metrics.netWt,
      cashSale: metrics.totalValuation,
      cost: metrics.estCost
    });

    if (postedId) {
      setAppState((prev) => ({
        ...prev,
        jewelleryStock: prev.jewelleryStock.map((j) =>
          j.id === item.id ? { ...j, status: 'Sold' } : j
        )
      }));
    }
  };

  const filteredStock = appState.jewelleryStock.filter(
    (item) => categoryFilter === 'ALL' || item.category === categoryFilter
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Stock Jewellery (Tag-Level Inventory)</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Live tag valuation dynamically pegged to 24K spot ({fmtAED(rates['24K'])}/g), net metal weight, making charges, and stone value.
          </p>
        </div>
        <button
          onClick={() => setAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/80 hover:bg-white/[0.15] text-white text-sm font-semibold shadow-[0_6px_22px_rgba(31,38,135,0.12)]"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          Add Jewellery Tag
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {['ALL', 'Bridal Sets', 'Rings', 'Necklaces', 'Bangles', 'Earrings'].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              categoryFilter === cat
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white'
                : 'bg-white/60 text-slate-700 border border-white/70 hover:bg-white/[0.85]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Inventory Table */}
      <div className="bg-white/[0.55] backdrop-blur-xl rounded-2xl border border-white/60 shadow-[0_8px_32px_rgba(31,38,135,0.12)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-white/25 text-slate-600 uppercase tracking-wider border-b border-white/[0.55]">
                <th className="py-3.5 px-4">Tag SKU</th>
                <th className="py-3.5 px-4">Item Description</th>
                <th className="py-3.5 px-3">Karat</th>
                <th className="py-3.5 px-3 text-right">Gross (g)</th>
                <th className="py-3.5 px-3 text-right">Stone (g)</th>
                <th className="py-3.5 px-3 text-right">Net Gold (g)</th>
                <th className="py-3.5 px-3 text-right">Fine 24K (g)</th>
                <th className="py-3.5 px-3 text-right">Making/g</th>
                <th className="py-3.5 px-4 text-right">Tag Value (AED)</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/30">
              {filteredStock.map((item) => {
                const { netWt, fineWt, totalValuation } = computeTagMetrics(item);
                return (
                  <tr key={item.id} className="hover:bg-white/30">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{item.id}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{item.name}</div>
                      <div className="text-[11px] text-slate-600">{item.category}</div>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="px-2 py-0.5 rounded bg-amber-400/20 text-amber-800 font-mono font-bold border border-amber-400/30">
                        {item.karat}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums">{item.grossWeight.toFixed(3)}</td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-600">
                      {item.stoneWeight.toFixed(3)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold">{netWt.toFixed(3)}</td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-amber-700 font-semibold">
                      {fineWt.toFixed(3)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-600">
                      AED {item.makingChargePerGram}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-slate-900">
                      {fmtAED(totalValuation)}
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          item.status === 'In Stock'
                            ? 'bg-emerald-400/20 text-emerald-700'
                            : item.status === 'Reserved'
                            ? 'bg-amber-400/20 text-amber-700'
                            : 'bg-white/50 text-slate-600'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {item.status !== 'Sold' ? (
                        <button
                          onClick={() => handleQuickSellToDaybook(item)}
                          className="px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-amber-600 text-white text-[11px] font-semibold transition-colors"
                        >
                          Quick Sell → Daybook
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-600 font-medium">Posted</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Jewellery Tag Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/[0.35] backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white/[0.72] backdrop-blur-2xl rounded-2xl max-w-lg w-full p-6 shadow-[0_20px_60px_rgba(31,38,135,0.22)] border border-white/[0.55]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg text-slate-900">Register New Jewellery Tag</h3>
              <button onClick={() => setAddModalOpen(false)} className="text-slate-600 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddJewellery} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Piece Title / Design Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., 22K Royal Majlis Filigree Necklace"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
                  <select
                    value={newItem.category}
                    onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm bg-white/[0.55] backdrop-blur-xl"
                  >
                    <option>Rings</option>
                    <option>Necklaces</option>
                    <option>Bangles</option>
                    <option>Earrings</option>
                    <option>Bridal Sets</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Gold Purity (Karat)</label>
                  <select
                    value={newItem.karat}
                    onChange={(e) => setNewItem({ ...newItem, karat: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm bg-white/[0.55] backdrop-blur-xl font-mono"
                  >
                    <option value="22K">22K (916)</option>
                    <option value="18K">18K (750)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Gross Weight (g)</label>
                  <input
                    type="number"
                    step="0.001"
                    min="0.1"
                    required
                    value={newItem.grossWeight}
                    onChange={(e) => setNewItem({ ...newItem, grossWeight: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Stone Weight (g)</label>
                  <input
                    type="number"
                    step="0.001"
                    min="0"
                    value={newItem.stoneWeight}
                    onChange={(e) => setNewItem({ ...newItem, stoneWeight: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Making Charge (AED / g)</label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={newItem.makingChargePerGram}
                    onChange={(e) => setNewItem({ ...newItem, makingChargePerGram: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Diamond/Gem Value (AED)</label>
                  <input
                    type="number"
                    step="10"
                    min="0"
                    value={newItem.stoneValue}
                    onChange={(e) => setNewItem({ ...newItem, stoneValue: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm font-mono"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm text-slate-600 hover:bg-white/50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-amber-400 to-orange-500 text-white hover:from-amber-300 hover:to-orange-400"
                >
                  Save to Vault
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODULE 5: STOCK DIAMOND (LOOSE PARCELS & CERTIFIED SOLITAIRES)
// ============================================================================

function DiamondStockModule({ appState, setAppState, showToast }) {
  const [shapeFilter, setShapeFilter] = useState('ALL');
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [newDiamond, setNewDiamond] = useState({
    certLab: 'GIA',
    certNumber: '',
    shape: 'Round',
    carats: '',
    color: 'E',
    clarity: 'VVS1',
    cut: 'Triple Ex',
    costPerCarat: '',
    vaultLocation: 'Safe Box A-1'
  });

  const handleAddDiamond = (e) => {
    e.preventDefault();
    const created = {
      id: `DIA-${newDiamond.certLab}-${Math.floor(100000 + Math.random() * 899999)}`,
      certLab: newDiamond.certLab,
      certNumber: newDiamond.certNumber || `${newDiamond.certLab}-${Math.floor(1000000 + Math.random() * 9000000)}`,
      shape: newDiamond.shape,
      carats: parseFloat(newDiamond.carats) || 0,
      color: newDiamond.color,
      clarity: newDiamond.clarity,
      cut: newDiamond.cut,
      costPerCarat: parseFloat(newDiamond.costPerCarat) || 0,
      vaultLocation: newDiamond.vaultLocation,
      status: 'Available'
    };
    setAppState((prev) => ({
      ...prev,
      diamondStock: [created, ...prev.diamondStock]
    }));
    setAddModalOpen(false);
    setNewDiamond({
      certLab: 'GIA',
      certNumber: '',
      shape: 'Round',
      carats: '',
      color: 'E',
      clarity: 'VVS1',
      cut: 'Triple Ex',
      costPerCarat: '',
      vaultLocation: 'Safe Box A-1'
    });
    showToast(`Registered ${created.carats}ct ${created.shape} (${created.certNumber}) in diamond safe.`, 'success');
  };

  const toggleAllocate = (id) => {
    setAppState((prev) => ({
      ...prev,
      diamondStock: prev.diamondStock.map((d) => {
        if (d.id !== id) return d;
        const nextStatus = d.status === 'Available' ? 'Allocated to Order' : 'Available';
        showToast(`Diamond ${d.certNumber} marked as ${nextStatus}.`, 'info');
        return { ...d, status: nextStatus };
      })
    }));
  };

  const filteredDiamonds = appState.diamondStock.filter(
    (d) => shapeFilter === 'ALL' || d.shape === shapeFilter
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Stock Diamond (Certified Solitaires & Parcels)</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            GIA/IGI dossier tracking, 4Cs grading specs, carat valuation, and workshop production allocation.
          </p>
        </div>
        <button
          onClick={() => setAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/80 hover:bg-white/[0.15] text-white text-sm font-semibold shadow-[0_6px_22px_rgba(31,38,135,0.12)]"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          Add Diamond Lot / Cert
        </button>
      </div>

      {/* Shape Filters */}
      <div className="flex flex-wrap gap-2">
        {['ALL', 'Round', 'Oval', 'Emerald', 'Pear', 'Cushion'].map((sh) => (
          <button
            key={sh}
            onClick={() => setShapeFilter(sh)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              shapeFilter === sh
                ? 'bg-gradient-to-r from-sky-400 to-cyan-500 text-white'
                : 'bg-white/60 text-slate-700 border border-white/70 hover:bg-white/[0.85]'
            }`}
          >
            {sh}
          </button>
        ))}
      </div>

      {/* Diamonds Table */}
      <div className="bg-white/[0.55] backdrop-blur-xl rounded-2xl border border-white/60 shadow-[0_8px_32px_rgba(31,38,135,0.12)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-white/25 text-slate-600 uppercase tracking-wider border-b border-white/[0.55]">
                <th className="py-3.5 px-4">Lab / Cert #</th>
                <th className="py-3.5 px-4">Shape</th>
                <th className="py-3.5 px-3 text-right">Carats (ct)</th>
                <th className="py-3.5 px-3">Color</th>
                <th className="py-3.5 px-3">Clarity</th>
                <th className="py-3.5 px-3">Cut Grade</th>
                <th className="py-3.5 px-3 text-right">Cost / Ct</th>
                <th className="py-3.5 px-4 text-right">Total Value (AED)</th>
                <th className="py-3.5 px-3">Vault Safe</th>
                <th className="py-3.5 px-4 text-right">Status / Allocation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/30">
              {filteredDiamonds.map((d) => {
                const totalVal = d.carats * d.costPerCarat;
                return (
                  <tr key={d.id} className="hover:bg-white/30">
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-1.5 py-0.5 rounded bg-sky-400/20 text-sky-800 font-bold text-[10px] mr-1.5 border border-sky-400/[0.35]">
                        {d.certLab}
                      </span>
                      <span className="font-mono font-semibold text-slate-800">{d.certNumber}</span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900">{d.shape}</td>
                    <td className="py-3.5 px-3 text-right font-mono font-bold tabular-nums">{d.carats.toFixed(2)} ct</td>
                    <td className="py-3.5 px-3 font-mono font-semibold">{d.color}</td>
                    <td className="py-3.5 px-3 font-mono font-semibold">{d.clarity}</td>
                    <td className="py-3.5 px-3 text-slate-600">{d.cut}</td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-600">
                      {fmtAED(d.costPerCarat)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-slate-900">
                      {fmtAED(totalVal)}
                    </td>
                    <td className="py-3.5 px-3 text-slate-600">{d.vaultLocation}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => toggleAllocate(d.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                          d.status === 'Available'
                            ? 'bg-emerald-400/20 text-emerald-700 border-emerald-400/[0.35] hover:bg-emerald-300/30'
                            : 'bg-amber-400/20 text-amber-800 border-amber-400/30 hover:bg-amber-300/30'
                        }`}
                      >
                        {d.status}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Diamond Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/[0.35] backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white/[0.72] backdrop-blur-2xl rounded-2xl max-w-lg w-full p-6 shadow-[0_20px_60px_rgba(31,38,135,0.22)] border border-white/[0.55]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg text-slate-900">Add Diamond Solitaire / Parcel</h3>
              <button onClick={() => setAddModalOpen(false)} className="text-slate-600 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddDiamond} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Certifying Lab</label>
                  <select
                    value={newDiamond.certLab}
                    onChange={(e) => setNewDiamond({ ...newDiamond, certLab: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm bg-white/[0.55] backdrop-blur-xl"
                  >
                    <option>GIA</option>
                    <option>IGI</option>
                    <option>HRD</option>
                    <option>Parcel</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Dossier / Lot #</label>
                  <input
                    type="text"
                    required
                    placeholder="GIA-74910283"
                    value={newDiamond.certNumber}
                    onChange={(e) => setNewDiamond({ ...newDiamond, certNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Shape</label>
                  <select
                    value={newDiamond.shape}
                    onChange={(e) => setNewDiamond({ ...newDiamond, shape: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm bg-white/[0.55] backdrop-blur-xl"
                  >
                    <option>Round</option>
                    <option>Oval</option>
                    <option>Emerald</option>
                    <option>Pear</option>
                    <option>Cushion</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Carats (ct)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={newDiamond.carats}
                    onChange={(e) => setNewDiamond({ ...newDiamond, carats: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Cost / Carat (AED)</label>
                  <input
                    type="number"
                    step="10"
                    min="1"
                    required
                    value={newDiamond.costPerCarat}
                    onChange={(e) => setNewDiamond({ ...newDiamond, costPerCarat: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Color</label>
                  <select
                    value={newDiamond.color}
                    onChange={(e) => setNewDiamond({ ...newDiamond, color: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm bg-white/[0.55] backdrop-blur-xl font-mono"
                  >
                    {['D', 'E', 'F', 'G', 'H', 'I', 'J', 'E-F'].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Clarity</label>
                  <select
                    value={newDiamond.clarity}
                    onChange={(e) => setNewDiamond({ ...newDiamond, clarity: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm bg-white/[0.55] backdrop-blur-xl font-mono"
                  >
                    {['IF', 'VVS1', 'VVS2', 'VS1', 'VS2', 'VVS1-VVS2'].map((cl) => (
                      <option key={cl}>{cl}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Vault Location</label>
                  <input
                    type="text"
                    value={newDiamond.vaultLocation}
                    onChange={(e) => setNewDiamond({ ...newDiamond, vaultLocation: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm text-slate-600 hover:bg-white/50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-sky-400 to-cyan-500 text-white hover:from-sky-300 hover:to-cyan-400"
                >
                  Add to Diamond Vault
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODULE 6: OLD JEWELLERY / SCRAP GOLD & REFINING DESK
// ============================================================================

function ScrapRefiningModule({ appState, setAppState, rates, addDaybookEntry, showToast }) {
  const [source, setSource] = useState('Walk-in Customer Exchange');
  const [description, setDescription] = useState('Old 21K & 18K Broken Chains / Bangles');
  const [grossWeight, setGrossWeight] = useState('25.000');
  const [testedPurityPct, setTestedPurityPct] = useState('87.5');
  const [meltingLossPct, setMeltingLossPct] = useState('2.0');
  const [payoutMarginPct, setPayoutMarginPct] = useState('2.5'); // Dealer buyback spread below spot

  // Live Assay & Buyback Calculator
  const assayCalc = useMemo(() => {
    const gross = Math.max(0, parseFloat(grossWeight) || 0);
    const purity = Math.min(100, Math.max(0, parseFloat(testedPurityPct) || 0)) / 100;
    const meltLoss = Math.min(50, Math.max(0, parseFloat(meltingLossPct) || 0)) / 100;
    const spread = Math.min(30, Math.max(0, parseFloat(payoutMarginPct) || 0)) / 100;

    const rawFine = gross * purity;
    const netFineRecovered = +(rawFine * (1 - meltLoss)).toFixed(3);
    const effectiveRate = rates['24K'] * (1 - spread);
    const buybackPayoutAED = +(netFineRecovered * effectiveRate).toFixed(2);

    return {
      gross,
      netFineRecovered,
      effectiveRate: +effectiveRate.toFixed(2),
      buybackPayoutAED
    };
  }, [grossWeight, testedPurityPct, meltingLossPct, payoutMarginPct, rates]);

  const handlePostScrapPurchase = (e) => {
    e.preventDefault();
    if (assayCalc.gross <= 0 || assayCalc.buybackPayoutAED <= 0) {
      showToast('Enter valid scrap gross weight and assay purity.', 'error');
      return;
    }

    const lotId = `SCR-0${appState.scrapLots.length + 1}`;
    const postedId = addDaybookEntry({
      particulars: `Old Gold Scrap Cash Purchase (${assayCalc.gross}g @ ${testedPurityPct}% purity, Net Fine ${assayCalc.netFineRecovered}g) - ${source}`,
      ref: lotId,
      folio: 'M-301',
      purity: '24K',
      grossWeight: assayCalc.gross,
      fineWeight: assayCalc.netFineRecovered,
      cashPurchase: assayCalc.buybackPayoutAED,
      cost: assayCalc.buybackPayoutAED
    });

    if (postedId) {
      const newLot = {
        id: lotId,
        date: getNowTimestamp().split(' ')[0],
        source,
        description,
        grossWeight: assayCalc.gross,
        testedPurityPct: parseFloat(testedPurityPct),
        meltingLossPct: parseFloat(meltingLossPct),
        netFineRecovered: assayCalc.netFineRecovered,
        buybackPaidAED: assayCalc.buybackPayoutAED,
        status: 'In Melting Vault'
      };
      setAppState((prev) => ({
        ...prev,
        scrapLots: [newLot, ...prev.scrapLots]
      }));
    }
  };

  const handleSendBatchToRefinery = () => {
    const activeLots = appState.scrapLots.filter((s) => s.status === 'In Melting Vault');
    if (activeLots.length === 0) {
      showToast('No scrap lots currently in the Melting Vault.', 'error');
      return;
    }

    const totalFineRecovered = +activeLots.reduce((s, l) => s + l.netFineRecovered, 0).toFixed(3);

    setAppState((prev) => ({
      ...prev,
      bullionVaultOpeningFineGrams: +(Number(prev.bullionVaultOpeningFineGrams) + totalFineRecovered).toFixed(3),
      scrapLots: prev.scrapLots.map((lot) =>
        lot.status === 'In Melting Vault' ? { ...lot, status: 'Refined to 24K Bullion' } : lot
      )
    }));
    showToast(`Refined ${totalFineRecovered}g into 24K Bullion Vault Inventory!`, 'success');
  };
  const vaultLots = appState.scrapLots.filter((l) => l.status === 'In Melting Vault');
  const totalVaultFine = vaultLots.reduce((s, l) => s + l.netFineRecovered, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Old Jewellery, Scrap Gold & Refining Desk</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            XRF/Touchstone assay buyback calculator, melting deduction tracking, and refinery bar conversion.
          </p>
        </div>
        <button
          onClick={handleSendBatchToRefinery}
          disabled={vaultLots.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 disabled:bg-slate-300 text-white text-sm font-semibold shadow-[0_6px_22px_rgba(31,38,135,0.12)]"
        >
          <Flame className="w-4 h-4" />
          Send Vault Batch to Refinery ({fmtGrams(totalVaultFine)})
        </button>
      </div>

      {/* Main Split Grid: Assay Calculator + Meltable Vault */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Interactive Old Gold Assay & Buyback Calculator */}
        <div className="xl:col-span-5 bg-white/[0.55] backdrop-blur-xl rounded-2xl border border-white/60 shadow-[0_8px_32px_rgba(31,38,135,0.12)] overflow-hidden">
          <div className="bg-slate-900/60 backdrop-blur-2xl text-white px-5 py-4 border-b border-white/10">
            <h3 className="font-bold text-base flex items-center gap-2">
              <Scale className="w-4 h-4 text-amber-400" />
              Old Gold Assay & Buyback Calculator
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">Live 24K Spot Reference: {fmtAED(rates['24K'])} / g</p>
          </div>

          <form onSubmit={handlePostScrapPurchase} className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Customer / Trade-In Source</label>
              <input
                type="text"
                required
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Old Jewellery Description</label>
              <input
                type="text"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Gross Weight (g)</label>
                <input
                  type="number"
                  step="0.001"
                  min="0.01"
                  required
                  value={grossWeight}
                  onChange={(e) => setGrossWeight(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Tested Purity (%)</label>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    step="0.1"
                    min="10"
                    max="99.9"
                    required
                    value={testedPurityPct}
                    onChange={(e) => setTestedPurityPct(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm font-mono font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Quick Karat Purity Buttons */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-slate-600 mr-1">Quick Fineness:</span>
              {[
                { label: '22K (91.6%)', val: '91.6' },
                { label: '21K (87.5%)', val: '87.5' },
                { label: '18K (75.0%)', val: '75.0' }
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setTestedPurityPct(preset.val)}
                  className="px-2.5 py-1 rounded-lg bg-white/40 hover:bg-amber-300/30 text-[11px] font-mono font-semibold text-slate-700"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Melting / Refining Loss (%)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="20"
                  value={meltingLossPct}
                  onChange={(e) => setMeltingLossPct(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Buyback Spread (%)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="25"
                  value={payoutMarginPct}
                  onChange={(e) => setPayoutMarginPct(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-white/[0.45] text-sm font-mono"
                />
              </div>
            </div>

            {/* Calculated Output Summary */}
            <div className="bg-amber-400/20 border border-amber-400/30 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-amber-900/80">Net Fine Gold Recovered (24K):</span>
                <span className="font-mono font-bold text-amber-950">{fmtGrams(assayCalc.netFineRecovered)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-amber-900/80">Effective Buyback Rate:</span>
                <span className="font-mono font-semibold text-amber-900">{fmtAED(assayCalc.effectiveRate)} / g</span>
              </div>
              <div className="pt-2 border-t border-amber-400/30 flex justify-between items-center">
                <span className="text-xs font-bold uppercase text-amber-900">Customer Payout (AED):</span>
                <span className="text-lg font-bold font-mono text-slate-900">{fmtAED(assayCalc.buybackPayoutAED)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-slate-900/80 hover:bg-white/[0.15] text-white text-sm font-semibold shadow-[0_6px_22px_rgba(31,38,135,0.12)] transition-all"
            >
              Post Scrap Purchase to Daybook
            </button>
          </form>
        </div>

        {/* Meltable Scrap Vault Inventory Table */}
        <div className="xl:col-span-7 bg-white/[0.55] backdrop-blur-xl rounded-2xl border border-white/60 shadow-[0_8px_32px_rgba(31,38,135,0.12)] overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-white/40 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">Scrap & Meltable Gold Vault Ledger</h3>
              <p className="text-xs text-slate-600">Tracked separately from hallmark finished inventory until refined</p>
            </div>
            <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-orange-400/20 text-orange-700 border border-orange-400/[0.35]">
              {vaultLots.length} Active Lots
            </span>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-white/25 text-slate-600 uppercase tracking-wider border-b border-white/[0.55]">
                  <th className="py-3 px-4">Lot ID</th>
                  <th className="py-3 px-4">Source / Description</th>
                  <th className="py-3 px-3 text-right">Gross (g)</th>
                  <th className="py-3 px-3 text-right">Assay %</th>
                  <th className="py-3 px-3 text-right">Net Fine (g)</th>
                  <th className="py-3 px-4 text-right">Paid (AED)</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/30">
                {appState.scrapLots.map((lot) => (
                  <tr key={lot.id} className="hover:bg-white/25">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{lot.id}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{lot.source}</div>
                      <div className="text-[11px] text-slate-600">{lot.description}</div>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums">{lot.grossWeight.toFixed(3)}</td>
                    <td className="py-3.5 px-3 text-right font-mono">{lot.testedPurityPct}%</td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums font-bold text-amber-700">
                      {lot.netFineRecovered.toFixed(3)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold">
                      {fmtAED(lot.buybackPaidAED)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          lot.status === 'In Melting Vault'
                            ? 'bg-orange-400/20 text-orange-700 border border-orange-400/[0.35]'
                            : 'bg-emerald-400/20 text-emerald-700 border border-emerald-400/[0.35]'
                        }`}
                      >
                        {lot.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}