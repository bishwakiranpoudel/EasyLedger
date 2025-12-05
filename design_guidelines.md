# HamroLedger Design Guidelines

## Design Approach
**System-Based Approach**: Utility-focused design prioritizing clarity, learnability, and efficiency for non-technical traditional Nepali wholesale business users. Draw inspiration from accounting software like QuickBooks and Wave, adapted for simplicity and touch-friendly interaction.

## Core Design Principles
1. **Simplicity First**: Every element serves a clear purpose; no decorative complexity
2. **Touch-Optimized**: Large tap targets for users who may use tablets or have limited precision
3. **High Contrast**: Clear visual hierarchy with strong contrast for readability
4. **Familiar Patterns**: Traditional business aesthetics that feel trustworthy and professional

## Typography
- **Primary Font**: Inter or Roboto via Google Fonts CDN (excellent Devanagari script support)
- **Headings**: Font weight 600-700, sizes: text-2xl (dashboard titles), text-xl (section headers), text-lg (card headers)
- **Body Text**: Font weight 400, text-base for standard content, text-sm for secondary information
- **Numbers/Amounts**: Font weight 600, tabular-nums for aligned financial figures
- **Bilingual Support**: Ensure font renders both English and Nepali (Devanagari) clearly at all sizes

## Layout System
**Spacing Units**: Use Tailwind units of 3, 4, 6, and 8 consistently
- Component padding: p-4 or p-6 for cards
- Section spacing: mb-6 or mb-8 between major sections
- Grid gaps: gap-4 or gap-6 for card grids
- Form field spacing: space-y-4 for stacked inputs

**Container Strategy**:
- Main content area: max-w-7xl mx-auto px-4
- Dashboard cards: Grid layout (grid-cols-1 md:grid-cols-2 lg:grid-cols-3) with gap-6
- Forms: max-w-2xl for optimal readability
- Reports/Tables: Full width with horizontal scroll on mobile

## Component Library

### Core Card Pattern (Foundation)
Every primary element uses: `rounded-md border border-gray-300 bg-white p-6 shadow-sm`
- Consistent 1px grey border as specified
- Subtle shadow for depth without distraction
- White background for clarity

### Navigation
- **Top Bar**: Fixed header with logo, language toggle (NP/EN flag icons), and user menu
- **Sidebar**: Icon-based vertical navigation with text labels, collapsible on mobile
- Icons: Use Heroicons (outline style) - Home, Users, ShoppingCart, CreditCard, DocumentText, ChartBar, Cog
- Active state: Solid left border (border-l-4) with subtle background tint

### Buttons
- **Primary Actions**: Large buttons (h-12 px-6 text-base) with full color fill
- **Secondary Actions**: Ghost buttons (border with transparent background)
- **Minimum Width**: min-w-32 for consistent sizing
- **Icon Buttons**: Square (h-10 w-10) for compact actions in tables
- **Touch Target**: Minimum 44px height for all interactive elements

### Form Components
- **Input Fields**: h-12 with px-4, border border-gray-300 rounded-md
- **Labels**: text-sm font-medium mb-2, using traditional terms (Jamma/Kharch, Prakar/Type)
- **Dropdowns**: Native select with custom arrow icon, same height as inputs
- **Date Pickers**: Simple text input with calendar icon, bikram sambat support
- **Number Inputs**: Right-aligned text, tabular-nums for financial amounts

### Data Display
- **KPI Cards**: Large centered numbers (text-3xl font-bold), descriptive label below (text-sm text-gray-600)
- **Trend Indicators**: Small arrow icons (↑↓) with green/red text showing percentage change
- **Tables**: Striped rows (even:bg-gray-50), sticky header, responsive horizontal scroll
- **Amount Display**: Bold numbers, right-aligned in tables, INR/NPR symbol prefix

### Status & Indicators
- **Color System**:
  - Green (#059669): Income, credit, positive trends, paid status
  - Red (#DC2626): Expenses, debit, negative trends, overdue status
  - Blue (#2563EB): Neutral information, links
  - Yellow/Amber (#D97706): Warnings, low stock alerts
- **Badges**: Small rounded-full px-3 py-1 text-xs font-medium with colored background

### Charts (Dashboard)
- **Library**: Chart.js via CDN for simple, performant visualizations
- **Chart Types**: Bar charts (sales/purchase trends), pie charts (expense categories), horizontal bars (party outstanding)
- **Colors**: Use green/red/blue palette consistently, muted tones for multiple data series
- **Minimal Design**: Clean grid lines, clear labels, no gradients or 3D effects

### Modal/Dialog Pattern
- **Overlay**: Semi-transparent backdrop (bg-black/50)
- **Container**: Centered card (max-w-lg) with same border-md styling
- **Header**: Clear title with close button (X icon)
- **Actions**: Right-aligned button group at bottom

## Accessibility & UX Considerations
- **Large Text**: Minimum text-base for all content (text-sm only for truly secondary info)
- **Clear Icons**: Always pair icons with text labels in primary navigation
- **Loading States**: Simple spinner with "Loading..." text in Nepali/English
- **Error Messages**: Red border on input fields with clear text explanation below
- **Success Feedback**: Brief toast notification (top-right) with checkmark icon
- **Empty States**: Friendly illustration with clear call-to-action ("Add your first party")

## Animations
**Minimal Approach**: Use only for feedback and clarity
- **Transitions**: Simple fade-in for modals (transition-opacity duration-200)
- **Hover States**: Subtle background change on buttons/cards (hover:bg-gray-50)
- **No Scroll Animations**: Keep content static and predictable

## Images
**No Hero Images**: This is a business application, not a marketing site
**Icons Only**: Use icon library (Heroicons) for all visual elements
**Party Logos**: Optional small avatar/logo upload (48x48px circle) for party records
**Reports**: Consider small illustrative icons for empty states only

## Mobile Responsiveness
- **Breakpoints**: Mobile-first approach, enhance at md: (768px) and lg: (1024px)
- **Navigation**: Hamburger menu on mobile, expanding to sidebar on desktop
- **Tables**: Horizontal scroll with sticky first column on mobile
- **Forms**: Full-width inputs on mobile, optimal width on desktop
- **Dashboard Grid**: Single column mobile, 2-3 columns desktop