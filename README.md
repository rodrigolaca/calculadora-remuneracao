<<<<<<< HEAD
# 💰 Calculadora de Remuneração Total - Total Compensation Calculator

A comprehensive web application for calculating, normalizing, and comparing total annual compensation across different job offers, considering direct remuneration, indirect benefits, deferred remuneration, work-associated costs, and qualitative factors.

## 🎯 Features

- **Dual Contract Support**: CLT (Formal Employment) and PJ (Autonomous Professional)
- **Multi-Currency**: Support for BRL, USD, and EUR
- **Comprehensive Compensation Breakdown**:
  - Direct Remuneration (salary, 13º salary, vacation)
  - Indirect Benefits (vouchers, FGTS, private pension, childcare)
  - Deferred Remuneration (stock options, bonuses)
  - Work-Associated Costs (commute, meals, clothing)
  
- **Accurate Tax Calculations**:
  - CLT: INSS (progressive with ceiling) + IRPF (annual)
  - PJ: Configurable effective tax percentage + accounting costs
  
- **Key Metrics**:
  - **💰 Salário Líquido Livre** - Free Liquid Net Salary (the primary metric!)
  - Gross Annual Salary
  - Net Annual Salary
  - Commute time analysis
  
- **Qualitative Assessment**: 
  - Structured scoring for 6 factors
  - Pros and Cons tracking
  - Quality of life calculations

- **Offer Comparison**: Side-by-side analysis with delta and percentage differences

- **Localization**: Portuguese (Brasil) and English

- **Data Persistence**: LocalStorage for saving offers

## 🛠️ Tech Stack

- React 18 + TypeScript
- Vite (build tool)
- TailwindCSS (styling)
- i18next (localization)
- React hooks + localStorage

## 🚀 Quick Start

```bash
# Install
npm install

# Dev server
npm run dev

# Build for production
npm run build
```

Visit `http://localhost:5173` after running dev server.

## 📁 Project Structure

```
src/
├── components/          # React UI components
├── calculations/        # Calculation engine & tax logic
├── hooks/              # Custom React hooks (data management)
├── types/              # TypeScript definitions
├── i18n/               # Translations
├── App.tsx             # Main component
└── index.css           # Styles
```

## 💡 How to Use

1. **Add Offer**: Click "Adicionar Oferta" button
2. **Fill Form**: Enter salary, benefits, taxes, and qualitative factors
3. **View Results**: Click on offer card to see detailed breakdown
4. **Compare**: Select 2 offers and click "Comparação" for side-by-side view
5. **Switch Language**: Use top-right language toggle

## 🧮 The "Salário Líquido Livre" Metric

This is the **key differentiator** - it shows only real, immediately usable money:

**Includes:**
- Monthly net salary × 12
- Recurring benefits (Transport, Food vouchers)
- Short-term bonuses
- 13º salary

**Excludes:**
- FGTS (locked until specific events)
- Private Pension (long-term, illiquid)
- Stock Options (vesting period)
- Retention bonuses (deferred)

This metric answers: **"How much actual cash can I spend this year?"**

## 🎨 Design

- Modern SaaS card-based interface
- Responsive (mobile, tablet, desktop)
- TailwindCSS utilities
- Collapsible form sections
- Color-coded metrics

## 🔧 Forms & Sections

### Basic Information
- Offer name
- Contract type (CLT/PJ)
- Currency (BRL/USD/EUR)

### Direct Remuneration
- Monthly salary
- Vacation days per year

### Indirect Benefits
- Transport & meal vouchers
- FGTS (CLT only)
- Private pension
- Childcare allowance
- Health plan
- Stock bonuses

### Deferred Remuneration
- Stock options
- Retention bonuses
- Signing bonuses

### Work Costs
- Commute expenses
- Extra meals
- Clothing

### Qualitative Factors
- Schedule flexibility (1-5)
- Remote work access (1-5)
- Culture (1-5)
- Company size (1-5)
- Learning & growth (1-5)
- Work/life balance (1-5)
- Pros & Cons lists
- Commute time tracking

### PJ-Specific
- Effective tax percentage
- Monthly accounting cost

## 📊 Comparison View

Side-by-side comparison showing:
- **Primary**: Salário Líquido Livre (highlighted)
- Gross annual salary
- Net annual salary
- Tax breakdowns
- Benefits details
- Qualitative scores
- Commute times

## 🌐 Localization

Currently supports:
- Portuguese (Brasil) - pt-BR
- English - en-US

To add languages:
1. Create `src/i18n/locales/[code].json`
2. Update `src/i18n/config.ts`

## 💾 Data Storage

All offers are saved to localStorage automatically. They persist between browser sessions unless cleared.

To export your data: Open browser DevTools → Application → LocalStorage → `compensation_calculator_offers`

## 📱 Responsive Design

- Desktop: Full 3-column grid
- Tablet: 2 columns
- Mobile: 1 column stacked

## 🎓 Tax Calculations Details

### CLT (Formal Employment)
**INSS (Monthly, Progressive):**
- 0-7.5% depending on salary bracket
- Ceiling: ~R$1,092.84/month (2024)

**IRPF (Annual, Progressive):**
- 0% to 27.5% depending on annual income
- Standard deduction applied

### PJ (Autonomous Professional)
**Configurable:**
- Effective tax percentage (user input)
- Monthly accounting costs
- Net = Gross - (Taxes + Accounting)

## 🚀 Future Enhancements

- [ ] Supabase cloud sync
- [ ] User authentication
- [ ] PDF export
- [ ] Currency conversion API
- [ ] Advanced analytics
- [ ] Salary growth projections
- [ ] Tax scenario modeling

## 📝 Notes

- All calculations use 2024/2025 tax rates
- Currency conversion is manual (user enters equivalent values)
- No internet required (fully offline-capable)
- Data never leaves your browser (no backend calls)

## 🆘 Troubleshooting

**Dev server won't start?**
```bash
# Clear node_modules and reinstall
rm -r node_modules
npm install
npm run dev
```

**Build fails?**
```bash
# Clear TypeScript cache
npm run build
```

**Lost my data?**
- Check if localStorage is enabled in your browser
- Data is stored per browser/device

## 📞 Support

Report issues or suggest features by reviewing the PRD (Product Requirements Document) in the project root.

---

**Built with ❤️ to help you make better job offer decisions.**

*Designed to be realistic, standardized, and decision-oriented.*
=======
# calculadora-remuneracao
Calculadora de remuneração e comparção de salários
>>>>>>> 11f53f30b3cb24cc5d01ca4dc533f831004ef9ae
