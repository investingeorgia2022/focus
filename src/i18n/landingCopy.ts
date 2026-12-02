/**
 * @fileoverview Full trilingual (English, Hebrew RTL, Georgian LTR) public landing
 * page and corporate rewards showcase copy for FOCUS Rewards.
 */

import type { LocaleCode } from './types';
import { CORPORATE_REWARD_IMAGES } from '../shared/rewardMedia';

export interface PublicBenefitShowcaseItem {
  readonly id: string;
  readonly imageUrl: string;
  readonly category: string;
  readonly title: string;
  readonly description: string;
  readonly sampleCoins: number;
  readonly availability: string;
  readonly eligibility: string;
  readonly redemptionCondition: string;
}

export interface PublicLandingCopy {
  readonly nav: {
    readonly forEmployees: string;
    readonly forBusinesses: string;
    readonly rewards: string;
    readonly pricing: string;
    readonly login: string;
    readonly createBusiness: string;
  };
  readonly hero: {
    readonly kicker: string;
    readonly headline: string;
    readonly supporting: string;
    readonly valueEmployeesLabel: string;
    readonly valueEmployeesDesc: string;
    readonly valueBusinessesLabel: string;
    readonly valueBusinessesDesc: string;
    readonly primaryCreateBusiness: string;
    readonly secondaryLogin: string;
    readonly secondaryOwnerInvite: string;
    readonly openWorkspace: string;
    readonly exploreDemo: string;
    readonly trustPrivacy: string;
    readonly trustGovernance: string;
    readonly imageAlt: string;
    readonly captionLeft: string;
    readonly captionRight: string;
  };
  readonly forEmployees: {
    readonly eyebrow: string;
    readonly headline: string;
    readonly subtitle: string;
    readonly points: ReadonlyArray<{
      readonly num: string;
      readonly title: string;
      readonly description: string;
    }>;
    readonly ctaLabel: string;
    readonly sideImageAlt: string;
    readonly sideCaptionTitle: string;
    readonly sideCaptionBody: string;
  };
  readonly forBusinesses: {
    readonly eyebrow: string;
    readonly headline: string;
    readonly subtitle: string;
    readonly governanceNote: string;
    readonly points: ReadonlyArray<{
      readonly num: string;
      readonly title: string;
      readonly description: string;
    }>;
    readonly primaryCta: string;
    readonly secondaryCta: string;
    readonly sideImageAlt: string;
  };
  readonly benefitsGallery: {
    readonly eyebrow: string;
    readonly headline: string;
    readonly subtitle: string;
    readonly complianceNote: string;
    readonly browseCta: string;
    readonly coinsUnit: string;
    readonly availabilityLabel: string;
    readonly eligibilityLabel: string;
    readonly conditionsLabel: string;
    readonly items: readonly PublicBenefitShowcaseItem[];
  };
  readonly pricingSection: {
    readonly headline: string;
    readonly subtitle: string;
    readonly seatsLabel: string;
    readonly upToSeatsPrefix: string;
    readonly seatsSuffix: string;
    readonly perMonthShort: string;
    readonly perMonthLong: string;
    readonly includedSummaryPrefix: string;
    readonly includedSummarySuffix: string;
    readonly viewFullPricingBtn: string;
  };
  readonly faqSection: {
    readonly headline: string;
    readonly items: ReadonlyArray<{
      readonly question: string;
      readonly answer: string;
    }>;
    readonly demoHeading: string;
    readonly demoSubtitle: string;
    readonly workEmailLabel: string;
    readonly companyNameLabel: string;
    readonly companySizeLabel: string;
    readonly employeesSuffix: string;
  };
  readonly footerSubtitle: string;
}

const EN_LANDING: PublicLandingCopy = {
  nav: {
    forEmployees: 'For Employees',
    forBusinesses: 'For Businesses',
    rewards: 'Benefits & Rewards',
    pricing: 'Pricing',
    login: 'Log In',
    createBusiness: 'Create Business Account',
  },
  hero: {
    kicker: 'Enterprise Employee Focus & Benefits Platform',
    headline: 'Focus Better. Get Rewarded.',
    supporting:
      'Turn focused work into meaningful rewards. FOCUS Rewards helps businesses recognize focused employees through structured incentives, benefits, and performance recognition.',
    valueEmployeesLabel: 'For Employees',
    valueEmployeesDesc:
      'Complete verified focus sessions, earn FocusCoins, and claim real employer-approved benefits.',
    valueBusinessesLabel: 'For Businesses',
    valueBusinessesDesc:
      'Build a focused work culture with centralized benefits governance, budgets, and privacy-safe team insights.',
    primaryCreateBusiness: 'Create Business Account',
    secondaryLogin: 'Log In',
    secondaryOwnerInvite: 'Redeem Business Invite',
    openWorkspace: 'Open Workspace',
    exploreDemo: 'Explore Workspace',
    trustPrivacy: 'Privacy-first D-3.08 architecture (no screen or keystroke tracking)',
    trustGovernance: 'Employer-approved budgets & audit trail',
    imageAlt: 'Modern corporate workspace with focused employee, headphones, and executive recognition box',
    captionLeft: 'FOCUS Rewards · Employee Benefits Center',
    captionRight: 'Verified Focus · Employer-Approved Incentives',
  },
  forEmployees: {
    eyebrow: 'For Employees',
    headline: 'Your Focus Deserves to Be Rewarded.',
    subtitle:
      'Stay present during deep work without intrusive monitoring. Every eligible focus session brings you closer to tangible rewards and recognition curated by your organization.',
    points: [
      {
        num: '01',
        title: 'Participate in Structured Focus Sessions',
        description:
          'Start dedicated deep-work blocks with built-in break intervals that help minimize unnecessary interruptions throughout the workday.',
      },
      {
        num: '02',
        title: 'Earn FocusCoins Through Verified Activity',
        description:
          'Accumulate non-cash FocusCoins automatically from eligible, server-verified focus sessions under your organization’s transparent accrual rules.',
      },
      {
        num: '03',
        title: 'Discover Employer-Curated Benefits',
        description:
          'Browse your company’s private Employee Benefits Center across dining, technology, wellness, travel, learning, and flexibility.',
      },
      {
        num: '04',
        title: 'Claim Eligible Gift Cards & Rewards',
        description:
          'Redeem eligible retail, dining, and experience vouchers or company-funded equipment with clear availability and redemption terms.',
      },
      {
        num: '05',
        title: 'Receive Recognition for Consistent Focus',
        description:
          'Earn professional achievements and manager appreciation for steady focus habits and completed Focus Goals.',
      },
      {
        num: '06',
        title: 'Access Meaningful Corporate Benefits',
        description:
          'Enjoy practical benefits employees genuinely value—from noise-canceling audio and spa passes to employer-approved flexibility privileges.',
      },
    ],
    ctaLabel: 'Log In to Employee Workspace',
    sideImageAlt: 'Brand-neutral matte black and gold corporate gift cards and voucher envelopes on slate',
    sideCaptionTitle: 'Transparent FocusCoins, Real Employer Benefits',
    sideCaptionBody:
      'FocusCoins are internal recognition credits redeemable exclusively inside your organization’s approved benefits catalog.',
  },
  forBusinesses: {
    eyebrow: 'For Businesses',
    headline: 'Build a More Focused Workforce.',
    subtitle:
      'Give HR leaders, department heads, and executives a single structured platform to encourage focused work habits and manage employee incentives with full financial governance.',
    governanceNote:
      'No invasive surveillance and no inflated ROI claims—only structured policies, explicit owner approvals, and clear organization-level reporting.',
    points: [
      {
        num: '01',
        title: 'Encourage Fewer Phone & Tab Distractions',
        description:
          'Promote intentional deep-work windows that help employees step away from unnecessary phone notifications and constant context switching.',
      },
      {
        num: '02',
        title: 'Cultivate a Focused Work Environment',
        description:
          'Align teams around shared focus norms and healthy rest rhythms rather than burnout-inducing surveillance tools.',
      },
      {
        num: '03',
        title: 'Recognize Consistent Focus Habits',
        description:
          'Reward employees who show steady commitment to distraction-free work through structured milestones and manager recognition.',
      },
      {
        num: '04',
        title: 'Run Structured Employee Incentive Programs',
        description:
          'Configure 8 corporate benefit categories—from dining and wellness to professional development and approved bonuses—tailored to your company.',
      },
      {
        num: '05',
        title: 'Manage Rewards & Benefits Centrally',
        description:
          'Control catalog inventory, eligibility by department or role, per-employee claim limits, and redemption fulfillment from one console.',
      },
      {
        num: '06',
        title: 'Monitor Organization-Level Engagement Trends',
        description:
          'Review aggregate department participation and benefits utilization trends while preserving employee privacy boundaries.',
      },
      {
        num: '07',
        title: 'Enforce Budgets & Owner Approval Policies',
        description:
          'Set monthly reward budget caps, record actual employer costs, and require explicit Business Owner sign-off on financial or time-off benefits.',
      },
      {
        num: '08',
        title: 'Drive Team Participation with Custom Focus Goals',
        description:
          'Launch business-defined team focus goals and optional team recognition initiatives aligned with quarterly priorities.',
      },
    ],
    primaryCta: 'Create Business Account',
    secondaryCta: 'View Enterprise Pricing',
    sideImageAlt: 'Executive tablet, stylus, and leather corporate portfolio on dark charcoal stone desk',
  },
  benefitsGallery: {
    eyebrow: 'Corporate Benefits & Incentives Catalog',
    headline: 'Realistic Rewards Employees Actually Value.',
    subtitle:
      'Organizations configure their own private catalog across 8 corporate benefit categories. Every item clearly displays its FocusCoins requirement, availability, eligibility, and fulfillment terms.',
    complianceNote:
      'Illustrative enterprise catalog examples. Actual benefits, stock, FocusCoins rates, and partner vouchers are configured and approved by each organization; no unintegrated merchant redemption is implied.',
    browseCta: 'Open Employee Benefits Center',
    coinsUnit: 'FocusCoins',
    availabilityLabel: 'Availability',
    eligibilityLabel: 'Eligibility',
    conditionsLabel: 'Conditions',
    items: [
      {
        id: 'cat-gift-cards',
        imageUrl: CORPORATE_REWARD_IMAGES.giftCards,
        category: 'Gift Cards',
        title: 'Retail, Dining & Shopping Vouchers',
        description:
          'Brand-neutral corporate gift cards and shopping or entertainment vouchers issued under your employer’s approved voucher program.',
        sampleCoins: 450,
        availability: 'Employer-managed stock',
        eligibility: 'All eligible employees',
        redemptionCondition: 'Digital voucher issued upon HR or automated verification.',
      },
      {
        id: 'cat-financial',
        imageUrl: CORPORATE_REWARD_IMAGES.financialIncentives,
        category: 'Financial Incentives',
        title: 'Approved Performance Incentive Bonus',
        description:
          'Structured one-time monetary recognition or corporate achievement award authorized directly by the Business Owner.',
        sampleCoins: 900,
        availability: 'Budget-capped quarterly',
        eligibility: 'Active full-time employees',
        redemptionCondition: 'Requires explicit Business Owner approval; processed via payroll.',
      },
      {
        id: 'cat-technology',
        imageUrl: CORPORATE_REWARD_IMAGES.technologyAudioWatch,
        category: 'Technology',
        title: 'ANC Headphones, Smartwatch & Earbuds',
        description:
          'Premium wireless noise-canceling headphones, smartwatches, earbuds, and tablets supporting modern focused work.',
        sampleCoins: 680,
        availability: 'Limited inventory',
        eligibility: 'Eligible departments & roles',
        redemptionCondition: 'Dispatched via internal IT & Workplace Operations desk.',
      },
      {
        id: 'cat-dining',
        imageUrl: CORPORATE_REWARD_IMAGES.fineDining,
        category: 'Dining',
        title: 'Fine Dining & Restaurant Experience',
        description:
          'Upscale restaurant vouchers, curated evening dining experiences, and recurring workday meal allowances.',
        sampleCoins: 420,
        availability: 'Monthly allocation',
        eligibility: 'All active staff',
        redemptionCondition: 'Issued as an employer-approved dining voucher code.',
      },
      {
        id: 'cat-travel',
        imageUrl: CORPORATE_REWARD_IMAGES.travelExperiences,
        category: 'Travel & Experiences',
        title: 'Boutique Hotel Stay & Weekend Getaway',
        description:
          'Executive hospitality stays, weekend travel vouchers, and curated leisure experiences for sustained focus milestones.',
        sampleCoins: 840,
        availability: 'Seasonal allocation',
        eligibility: 'Eligible tenure & tier',
        redemptionCondition: 'Coordinated with People Operations 14 days in advance.',
      },
      {
        id: 'cat-wellness',
        imageUrl: CORPORATE_REWARD_IMAGES.wellnessSpaFitness,
        category: 'Wellness',
        title: 'Spa Retreat & Fitness Club Membership',
        description:
          'Athletic club passes, restorative spa vouchers, and health & recovery memberships supporting sustainable work habits.',
        sampleCoins: 320,
        availability: 'Ongoing monthly pass',
        eligibility: 'All active staff',
        redemptionCondition: 'Confirmed through company wellness benefit administration.',
      },
      {
        id: 'cat-prof-dev',
        imageUrl: CORPORATE_REWARD_IMAGES.professionalDevelopment,
        category: 'Professional Development',
        title: 'Courses, Certifications & Conferences',
        description:
          'Employer-sponsored stipends toward accredited industry certifications, executive training programs, and conferences.',
        sampleCoins: 520,
        availability: 'Per-quarter credit',
        eligibility: 'All eligible employees',
        redemptionCondition: 'Submit course registration or invoice to Learning & Development.',
      },
      {
        id: 'cat-time-flex',
        imageUrl: CORPORATE_REWARD_IMAGES.timeFlexibility,
        category: 'Time & Flexibility',
        title: 'Approved Early Release & Flexible Day',
        description:
          'Non-monetary privilege cards granting approved early departure, extra paid time-off credits, or flexible remote focus days.',
        sampleCoins: 360,
        availability: 'Subject to team schedule',
        eligibility: 'Approved by manager & owner',
        redemptionCondition: 'Requires Business Owner policy approval and 48h advance notice.',
      },
    ],
  },
  pricingSection: {
    headline: 'Transparent B2B Licensing Built to Scale',
    subtitle:
      'Starter, Growth, and Enterprise tiers with predictable seat pricing, 15% annual billing savings, and zero hidden employee fees.',
    seatsLabel: 'Estimated Active Company Seats',
    upToSeatsPrefix: 'Up to',
    seatsSuffix: 'seats',
    perMonthShort: '/mo',
    perMonthLong: '/ month',
    includedSummaryPrefix:
      'Includes organization-level insights, Focus Goals, Employee Benefits Center, role governance, and',
    includedSummarySuffix: 'base seats.',
    viewFullPricingBtn: 'View Full Enterprise Pricing',
  },
  faqSection: {
    headline: 'Enterprise Governance & Privacy FAQ',
    items: [
      {
        question: 'Does FOCUS Rewards capture screens, keystrokes, or webcams?',
        answer:
          'No. Invasive employee surveillance is prohibited by architecture and policy. FOCUS Rewards validates intentional focus sessions and away-time exclusions without recording screen content or keystrokes.',
      },
      {
        question: 'What can Business Owners and Managers see in analytics?',
        answer:
          'Under privacy rule D-3.08, leadership views aggregate organization and department engagement trends, benefits utilization, and budget consumption—preserving individual session privacy.',
      },
      {
        question: 'How are reward budgets and monetary incentives controlled?',
        answer:
          'Business Owners configure FocusCoins earning rates, monthly cash budget caps, per-employee claim limits, and explicit owner approval requirements for financial and time-off benefits.',
      },
    ],
    demoHeading: 'Request an Enterprise Pilot',
    demoSubtitle:
      'Share your organization details and our onboarding team will help configure your workspace, benefit categories, and governance policies.',
    workEmailLabel: 'Work Email',
    companyNameLabel: 'Company Name',
    companySizeLabel: 'Company Size',
    employeesSuffix: 'employees',
  },
  footerSubtitle: 'Enterprise Employee Focus & Corporate Benefits Platform',
};

const HE_LANDING: PublicLandingCopy = {
  nav: {
    forEmployees: 'לעובדים',
    forBusinesses: 'לארגונים ועסקים',
    rewards: 'הטבות ותגמולים',
    pricing: 'תמחור',
    login: 'כניסה',
    createBusiness: 'פתיחת חשבון עסקי',
  },
  hero: {
    kicker: 'פלטפורמה ארגונית למיקוד עובדים, תמריצים והטבות',
    headline: 'מתמקדים טוב יותר. מתוגמלים באמת.',
    supporting:
      'הופכים עבודה ממוקדת לתגמולים משמעותיים. FOCUS Rewards מסייעת לעסקים להוקיר עובדים ממוקדים באמצעות תמריצים מובנים, הטבות והוקרת ביצועים.',
    valueEmployeesLabel: 'לעובדים',
    valueEmployeesDesc:
      'השתתפו במפגשי מיקוד מאומתים, צברו FocusCoins וממשו הטבות ושוברים שאושרו על ידי המעסיק.',
    valueBusinessesLabel: 'לארגונים ועסקים',
    valueBusinessesDesc:
      'בנו סביבת עבודה ממוקדת עם ניהול הטבות מרכזי, תקציבים מבוקרים ותובנות ארגוניות השומרות על פרטיות.',
    primaryCreateBusiness: 'פתיחת חשבון עסקי',
    secondaryLogin: 'כניסה לחשבון',
    secondaryOwnerInvite: 'מימוש הזמנת עסק',
    openWorkspace: 'פתיחת סביבת העבודה',
    exploreDemo: 'כניסה למערכת',
    trustPrivacy: 'פרטיות D-3.08 (ללא צילום מסך או ניטור מקלדת)',
    trustGovernance: 'תקציבים מאושרי הנהלה ויומן ביקורת מלא',
    imageAlt: 'סביבת עבודה תאגידית מודרנית עם עובדת ממוקדת, אוזניות סינון רעשים ומארז הוקרה עסקי',
    captionLeft: 'FOCUS Rewards · מרכז ההטבות לעובדים',
    captionRight: 'מיקוד מאומת · תמריצים באישור מעסיק',
  },
  forEmployees: {
    eyebrow: 'לעובדים',
    headline: 'המיקוד שלך ראוי לתגמול אמיתי.',
    subtitle:
      'עבדו בריכוז עמוק ללא ניטור פולשני. כל מפגש מיקוד זכאי ומאומת מקרב אתכם להטבות איכותיות ולהוקרה מקצועית שמציע הארגון שלכם.',
    points: [
      {
        num: '01',
        title: 'השתתפות במפגשי מיקוד מובנים',
        description:
          'הפעילו בלוקי עבודה ממוקדים עם הפסקות מובנות שמסייעים לצמצם הפרעות והסחות דעת במהלך יום העבודה.',
      },
      {
        num: '02',
        title: 'צבירת FocusCoins מפעילות מיקוד מאומתת',
        description:
          'צברו מטבעות הוקרה פנימיים (FocusCoins) באופן אוטומטי ממפגשי מיקוד זכאים ומאומתים בשרת לפי כללי הארגון.',
      },
      {
        num: '03',
        title: 'גילוי הטבות ארגוניות מותאמות',
        description:
          'עיינו במרכז ההטבות הפרטי של החברה במגוון קטגוריות: מסעדות, טכנולוגיה, רווחה, נופש, פיתוח מקצועי וגמישות.',
      },
      {
        num: '04',
        title: 'מימוש כרטיסי מתנה ותגמולים זכאים',
        description:
          'ממשו שוברי קניות, מסעדות וחוויות או ציוד שאושר על ידי המעסיק עם תנאי זמינות ומימוש שקופים.',
      },
      {
        num: '05',
        title: 'הוקרה על עקביות והישגים מקצועיים',
        description:
          'קבלו הכרה מקצועית על התמדה במיקוד, השגת יעדי מיקוד (Focus Goals) ואבני דרך משמעותיות.',
      },
      {
        num: '06',
        title: 'גישה להטבות תאגידיות בעלות ערך אמיתי',
        description:
          'תיהנו מהטבות שעובדים באמת מעריכים — מאוזניות מקצועיות ומנויי ספא ועד הטבות זמן וגמישות באישור ההנהלה.',
      },
    ],
    ctaLabel: 'כניסה לאזור העובדים',
    sideImageAlt: 'כרטיסי מתנה תאגידיים יוקרתיים בגימור שחור וזהב עם מעטפות שובר',
    sideCaptionTitle: 'FocusCoins שקופים, הטבות מעסיק אמיתיות',
    sideCaptionBody:
      'FocusCoins הן נקודות הוקרה ארגוניות שאינן מזומן וניתנות למימוש אך ורק בקטלוג ההטבות המאושר של הארגון.',
  },
  forBusinesses: {
    eyebrow: 'לארגונים ועסקים',
    headline: 'בנו כוח עבודה ממוקד יותר.',
    subtitle:
      'העניקו למנהלי משאבי אנוש, ראשי מחלקות ובעלי עסקים מערכת מרכזית לעידוד תרבות מיקוד וניהול תוכניות תמריצים בשקיפות ובקרה מלאה.',
    governanceNote:
      'ללא מעקב פולשני וללא הבטחות שווא לתשואה מובטחת — רק מדיניות ברורה, אישורי בעל עסק ובקרת תקציב מסודרת.',
    points: [
      {
        num: '01',
        title: 'עידוד צמצום הסחות דעת מהטלפון',
        description:
          'עודדו חלונות עבודה ממוקדים המסייעים לעובדים לצמצם הסחות דעת מיותרות מהנייד ומעברי הקשר תכופים.',
      },
      {
        num: '02',
        title: 'טיפוח סביבת עבודה ממוקדת ומאוזנת',
        description:
          'בנו נורמות צוותיות של עבודה עמוקה לצד הפסקות בריאות במקום כלי ניטור שפוגעים באמון.',
      },
      {
        num: '03',
        title: 'הוקרת עובדים המפגינים עקביות במיקוד',
        description:
          'העניקו הערכה מובנית לעובדים המתמידים בעבודה ממוקדת באמצעות אבני דרך ותגמולים מוגדרים מראש.',
      },
      {
        num: '04',
        title: 'יצירת תוכניות תמריצים ארגוניות מובנות',
        description:
          'הגדירו קטלוג מותאם מתוך 8 קטגוריות תאגידיות — מתמריצים כספיים וגמישות ועד טכנולוגיה, רווחה ופיתוח מקצועי.',
      },
      {
        num: '05',
        title: 'ניהול מרכזי של הטבות, מלאי ומימושים',
        description:
          'שלטו בזמינות פריטים, זכאות לפי מחלקה או תפקיד, מגבלות מימוש לעובד וסטטוס אספקה ממסך ניהול אחד.',
      },
      {
        num: '06',
        title: 'מעקב אחר מגמות מעורבות ברמת הארגון',
        description:
          'צפו במגמות השתתפות מחלקתיות ובניצול ההטבות ברמה מצרפית תוך שמירה קפדנית על פרטיות העובדים.',
      },
      {
        num: '07',
        title: 'תקציבי תגמול ומדיניות אישורים קשיחה',
        description:
          'הגדירו תקרות תקציב חודשיות, תעדו עלויות מעסיק אמיתיות וחייבו אישור מפורש של בעל העסק להטבות כספיות וזמן.',
      },
      {
        num: '08',
        title: 'הנעת השתתפות צוותית דרך יעדים עסקיים',
        description:
          'הגדירו יעדי מיקוד (Focus Goals) ברמת הצוות והחברה לצד הוקרה קבוצתית אופציונלית.',
      },
    ],
    primaryCta: 'פתיחת חשבון עסקי',
    secondaryCta: 'צפייה בתוכניות ותמחור',
    sideImageAlt: 'טאבלט מנהלים, עט סטיילוס ותיק עסקי מעור שחור על שולחן אבן כהה',
  },
  benefitsGallery: {
    eyebrow: 'מרכז ההטבות והתמריצים הארגוני',
    headline: 'הטבות אמיתיות שעובדים באמת מעריכים.',
    subtitle:
      'כל ארגון מגדיר את הקטלוג הפרטי שלו מתוך 8 קטגוריות תאגידיות מקצועיות. כל כרטיס הטבה מציג בבירור עלות ב-FocusCoins, זמינות, זכאות ותנאי מימוש.',
    complianceNote:
      'דוגמאות לקטגוריות הטבות בארגון. ההטבות בפועל, המלאי, שיעורי ה-FocusCoins ושוברי השותפים נקבעים ומאושרים על ידי כל ארגון בנפרד; לא מובטח חיבור מסחרי חיצוני שלא הוגדר.',
    browseCta: 'למרכז ההטבות לעובדים',
    coinsUnit: 'FocusCoins',
    availabilityLabel: 'זמינות',
    eligibilityLabel: 'זכאות',
    conditionsLabel: 'תנאי מימוש',
    items: [
      {
        id: 'cat-gift-cards',
        imageUrl: CORPORATE_REWARD_IMAGES.giftCards,
        category: 'כרטיסי מתנה ושוברים',
        title: 'שוברי קניות, מסעדות ופנאי',
        description:
          'כרטיסי מתנה תאגידיים ושוברי רכישה או תרבות המונפקים במסגרת תוכנית השוברים המאושרת של הארגון.',
        sampleCoins: 450,
        availability: 'מלאי מנוהל ע"י הארגון',
        eligibility: 'כל העובדים הזכאים',
        redemptionCondition: 'הנפקת קוד שובר דיגיטלי לאחר אימות משאבי אנוש.',
      },
      {
        id: 'cat-financial',
        imageUrl: CORPORATE_REWARD_IMAGES.financialIncentives,
        category: 'תמריצים כספיים',
        title: 'מענק הוקרת ביצועים מאושר',
        description:
          'מענק כספי חד-פעמי או פרס הוקרה תאגידי שאושר ישירות על ידי בעל העסק בהתאם למדיניות התגמול.',
        sampleCoins: 900,
        availability: 'בכפוף לתקציב רבעוני',
        eligibility: 'עובדים פעילים במשרה מלאה',
        redemptionCondition: 'דורש אישור מפורש של בעל העסק; משולם במחזור השכר.',
      },
      {
        id: 'cat-technology',
        imageUrl: CORPORATE_REWARD_IMAGES.technologyAudioWatch,
        category: 'טכנולוגיה וציוד',
        title: 'אוזניות סינון רעשים, שעון חכם ואוזניות אלחוטיות',
        description:
          'אוזניות ANC מתקדמות, שעונים חכמים, אוזניות אלחוטיות וטאבלטים התומכים בסביבת עבודה מקצועית וממוקדת.',
        sampleCoins: 680,
        availability: 'מלאי מוגבל',
        eligibility: 'מחלקות ותפקידים זכאים',
        redemptionCondition: 'אספקה דרך צוות IT ותפעול משרדי לאחר אישור.',
      },
      {
        id: 'cat-dining',
        imageUrl: CORPORATE_REWARD_IMAGES.fineDining,
        category: 'אוכל ומסעדות',
        title: 'שובר ארוחת שף וחוויית מסעדה',
        description:
          'שוברי מסעדות איכות, חוויות קולינריות זוגיות ותקציבי ארוחות ליום העבודה.',
        sampleCoins: 420,
        availability: 'הקצאה חודשית',
        eligibility: 'כלל עובדי הארגון',
        redemptionCondition: 'הנפקת שובר דיגיטלי למסעדות שותפות שאושרו ע"י החברה.',
      },
      {
        id: 'cat-travel',
        imageUrl: CORPORATE_REWARD_IMAGES.travelExperiences,
        category: 'נופש וחוויות פרימיום',
        title: 'אירוח במלון בוטיק וחופשת סוף שבוע',
        description:
          'שוברי לינה במלונות בוטיק, נופש קצר וחוויות תרבות ואירוח כהוקרה על עקביות רבעונית.',
        sampleCoins: 840,
        availability: 'הקצאה עונתית',
        eligibility: 'עובדים העומדים בתנאי הוותק',
        redemptionCondition: 'בתיאום מול משאבי אנוש לפחות 14 ימים מראש.',
      },
      {
        id: 'cat-wellness',
        imageUrl: CORPORATE_REWARD_IMAGES.wellnessSpaFitness,
        category: 'רווחה, כושר וספא',
        title: 'מנוי כושר, ספא והתאוששות',
        description:
          'כרטיסיות למועדוני כושר, חבילות ספא ושוברי רווחה התומכים באיזון ובריאות לאורך זמן.',
        sampleCoins: 320,
        availability: 'הטבה חודשית מתחדשת',
        eligibility: 'כלל עובדי הארגון',
        redemptionCondition: 'מאושר ומונפק דרך מערך רווחת העובדים בחברה.',
      },
      {
        id: 'cat-prof-dev',
        imageUrl: CORPORATE_REWARD_IMAGES.professionalDevelopment,
        category: 'פיתוח מקצועי והכשרות',
        title: 'קורסים, הסמכות וכנסים מקצועיים',
        description:
          'תקציב הכשרה במימון המעסיק עבור קורסים מוכרים, הסמכות מקצועיות וכנסי תעשייה.',
        sampleCoins: 520,
        availability: 'הקצאה רבעונית',
        eligibility: 'כל העובדים הזכאים',
        redemptionCondition: 'הגשת אישור הרשמה או חשבונית למחלקת למידה ופיתוח.',
      },
      {
        id: 'cat-time-flex',
        imageUrl: CORPORATE_REWARD_IMAGES.timeFlexibility,
        category: 'זמן וגמישות',
        title: 'יציאה מוקדמת או יום עבודה גמיש מאושר',
        description:
          'הטבות שאינן כספיות המעניקות אישור ליציאה מוקדמת, שעות חופשה נוספות או יום מיקוד מרחוק.',
        sampleCoins: 360,
        availability: 'בכפוף ללו"ז הצוות',
        eligibility: 'באישור מנהל ובעל העסק',
        redemptionCondition: 'דורש אישור מדיניות בעל עסק ותיאום 48 שעות מראש.',
      },
    ],
  },
  pricingSection: {
    headline: 'תמחור B2B שקוף וצפוי לכל גודל ארגון',
    subtitle:
      'מסלולי Starter, Growth ו-Enterprise עם גמישות להרחבת מושבים וחיסכון של 15% בחיוב שנתי.',
    seatsLabel: 'מספר עובדים פעילים משוער',
    upToSeatsPrefix: 'עד',
    seatsSuffix: 'מושבים',
    perMonthShort: '/חודש',
    perMonthLong: '/ חודש',
    includedSummaryPrefix:
      'כולל תובנות ברמת הארגון, יעדי מיקוד, מרכז ההטבות לעובדים, הרשאות תפקידים ו-',
    includedSummarySuffix: 'מושבים בסיסיים.',
    viewFullPricingBtn: 'למחשבון התמחור המלא',
  },
  faqSection: {
    headline: 'שאלות נפוצות בנושא ממשל ופרטיות',
    items: [
      {
        question: 'האם FOCUS Rewards מצלמת מסך, מקליטה מקשים או מפעילה מצלמה?',
        answer:
          'לא. ניטור פולשני אסור ברמת הארכיטקטורה והמדיניות. המערכת מאמתת מפגשי מיקוד יזומים והחרגות זמן היעדרות בלבד, ללא גישה לתוכן המסך.',
      },
      {
        question: 'מה בעלי עסקים ומנהלים רואים בדוחות האנליטיקה?',
        answer:
          'בהתאם לכלל פרטיות D-3.08, ההנהלה רואה מגמות מעורבות מצרפיות ברמת הארגון והמחלקות, ניצול הטבות ותקציב — תוך שמירה על פרטיות העובד.',
      },
      {
        question: 'כיצד נשלטים תקציבי ההטבות והתמריצים הכספיים?',
        answer:
          'בעל העסק מגדיר את קצב צבירת ה-FocusCoins, תקרות התקציב החודשיות, מגבלות מימוש לכל עובד וחובת אישור בעל עסק עבור הטבות כספיות והטבות זמן.',
      },
    ],
    demoHeading: 'תיאום פיילוט ארגוני',
    demoSubtitle:
      'השאירו את פרטי החברה ונציג ההטמעה שלנו יסייע בהגדרת סביבת העבודה, קטגוריות ההטבות ומדיניות האישורים.',
    workEmailLabel: 'אימייל ארגוני',
    companyNameLabel: 'שם החברה',
    companySizeLabel: 'גודל הארגון',
    employeesSuffix: 'עובדים',
  },
  footerSubtitle: 'פלטפורמה ארגונית למיקוד עובדים והטבות תאגידיות',
};

const KA_LANDING: PublicLandingCopy = {
  nav: {
    forEmployees: 'თანამშრომლებისთვის',
    forBusinesses: 'ბიზნესებისთვის',
    rewards: 'ბენეფიტები და ჯილდოები',
    pricing: 'ფასები',
    login: 'შესვლა',
    createBusiness: 'ბიზნეს ანგარიშის შექმნა',
  },
  hero: {
    kicker: 'კორპორაციული ფოკუსისა და ბენეფიტების პლატფორმა',
    headline: 'უკეთესი ფოკუსი. რეალური ჯილდოები.',
    supporting:
      'აქციეთ ფოკუსირებული მუშაობა ღირებულ ჯილდოებად. FOCUS Rewards ეხმარება ბიზნესებს აღიარონ ფოკუსირებული თანამშრომლები სტრუქტურირებული წახალისების, ბენეფიტებისა და შედეგების აღიარების სისტემით.',
    valueEmployeesLabel: 'თანამშრომლებისთვის',
    valueEmployeesDesc:
      'მონაწილეობა მიიღეთ ვერიფიცირებულ ფოკუს სესიებში, დააგროვეთ FocusCoins და მოითხოვეთ დამსაქმებლის ბენეფიტები.',
    valueBusinessesLabel: 'ბიზნესებისთვის',
    valueBusinessesDesc:
      'შექმენით ფოკუსირებული სამუშაო გარემო ცენტრალიზებული ბენეფიტების, ბიუჯეტისა და აგრეგირებული ანალიტიკის მეშვეობით.',
    primaryCreateBusiness: 'ბიზნეს ანგარიშის შექმნა',
    secondaryLogin: 'შესვლა',
    secondaryOwnerInvite: 'ბიზნეს მოწვევის გააქტიურება',
    openWorkspace: 'სამუშაო სივრცის გახსნა',
    exploreDemo: 'სისტემაში შესვლა',
    trustPrivacy: 'D-3.08 კონფიდენციალურობა (ეკრანისა და კლავიატურის ჩაწერის გარეშე)',
    trustGovernance: 'მფლობელის დამტკიცებული ბიუჯეტები და აუდიტის ჟურნალი',
    imageAlt: 'თანამედროვე კორპორაციული სამუშაო სივრცე ფოკუსირებული თანამშრომლით, ყურსასმენებითა და ბენეფიტის ყუთით',
    captionLeft: 'FOCUS Rewards · თანამშრომელთა ბენეფიტების ცენტრი',
    captionRight: 'ვერიფიცირებული ფოკუსი · დამსაქმებლის დამტკიცებული წახალისება',
  },
  forEmployees: {
    eyebrow: 'თანამშრომლებისთვის',
    headline: 'თქვენი ფოკუსი დაფასებას იმსახურებს.',
    subtitle:
      'იმუშავეთ მშვიდად და კონცენტრირებულად ინვაზიური თვალთვალის გარეშე. ყოველი ვერიფიცირებული ფოკუს სესია გაახლოებთ თქვენი ორგანიზაციის მიერ შემოთავაზებულ რეალურ ბენეფიტებთან.',
    points: [
      {
        num: '01',
        title: 'სტრუქტურირებულ ფოკუს სესიებში მონაწილეობა',
        description:
          'დაიწყეთ ღრმა მუშაობის ბლოკები დაგეგმილი შესვენებებით, რაც ამცირებს ყოველდღიურ შეფერხებებს.',
      },
      {
        num: '02',
        title: 'FocusCoins-ის დაგროვება ვერიფიცირებული აქტივობით',
        description:
          'ავტომატურად მიიღეთ არაფულადი FocusCoins კრედიტები სერვერზე ვერიფიცირებული ფოკუს სესიებისთვის ორგანიზაციის წესებით.',
      },
      {
        num: '03',
        title: 'დამსაქმებლის მიერ შერჩეული ბენეფიტების აღმოჩენა',
        description:
          'დაათვალიერეთ თქვენი კომპანიის თანამშრომელთა ბენეფიტების ცენტრი: რესტორნები, ტექნიკა, ველნესი, მოგზაურობა და განვითარება.',
      },
      {
        num: '04',
        title: 'სასაჩუქრე ბარათებისა და ჯილდოების მოთხოვნა',
        description:
          'გადაცვალეთ FocusCoins დამტკიცებულ ვაუჩერებსა და კორპორაციულ ჯილდოებზე გამჭვირვალე ხელმისაწვდომობითა და პირობებით.',
      },
      {
        num: '05',
        title: 'აღიარება სტაბილური ფოკუსისა და მიღწევებისთვის',
        description:
          'მიიღეთ პროფესიული მიღწევები და ხელმძღვანელობის აღიარება ფოკუსის მიზნების (Focus Goals) შესრულებისთვის.',
      },
      {
        num: '06',
        title: 'წვდომა ღირებულ კორპორაციულ ბენეფიტებზე',
        description:
          'ისარგებლეთ რეალური ბენეფიტებით — ხმაურის დამხშობი ყურსასმენებიდან და სპა აბონემენტებიდან მოქნილ სამუშაო პრივილეგიებამდე.',
      },
    ],
    ctaLabel: 'თანამშრომლის სივრცეში შესვლა',
    sideImageAlt: 'შავი და ოქროსფერი კორპორაციული სასაჩუქრე ბარათები და კონვერტები ქვის ზედაპირზე',
    sideCaptionTitle: 'გამჭვირვალე FocusCoins, რეალური ბენეფიტები',
    sideCaptionBody:
      'FocusCoins არის შიდა აღიარების კრედიტები, რომლებიც გამოიყენება მხოლოდ თქვენი ორგანიზაციის დამტკიცებულ კატალოგში.',
  },
  forBusinesses: {
    eyebrow: 'ბიზნესებისთვის',
    headline: 'შექმენით უფრო ფოკუსირებული გუნდი.',
    subtitle:
      'მიეცით HR ლიდერებს, დეპარტამენტის ხელმძღვანელებსა და ბიზნესის მფლობელებს ერთიანი პლატფორმა ფოკუსის კულტურის წასახალისებლად და ბენეფიტების სამართავად.',
    governanceNote:
      'ინვაზიური თვალთვალისა და დაუსაბუთებელი დაპირებების გარეშე — მხოლოდ მკაფიო პოლიტიკა, მფლობელის დამტკიცებები და ორგანიზაციული ანალიტიკა.',
    points: [
      {
        num: '01',
        title: 'ტელეფონით ყურადღების გაფანტვის შემცირება',
        description:
          'წაახალისეთ ფოკუსირებული სამუშაო პერიოდები, რომლებიც ეხმარება თანამშრომლებს შეამცირონ არასაჭირო შეტყობინებები და შეწყვეტები.',
      },
      {
        num: '02',
        title: 'უფრო მშვიდი და ფოკუსირებული სამუშაო გარემო',
        description:
          'ჩამოაყალიბეთ გუნდური ფოკუსის ნორმები და ჯანსაღი შესვენების რიტმი გადაღლის გარეშე.',
      },
      {
        num: '03',
        title: 'სტაბილური ფოკუსის მქონე თანამშრომლების აღიარება',
        description:
          'დააფასეთ თანამშრომლები, რომლებიც სისტემატურად იჩენენ კონცენტრაციას სტრუქტურირებული მიღწევებით.',
      },
      {
        num: '04',
        title: 'სტრუქტურირებული წახალისების პროგრამები',
        description:
          'მოირგეთ 8 კორპორაციული ბენეფიტის კატეგორია — ფინანსური წახალისებიდან და მოქნილი დროიდან ველნესსა და ტრენინგებამდე.',
      },
      {
        num: '05',
        title: 'ჯილდოებისა და ბენეფიტების ცენტრალიზებული მართვა',
        description:
          'აკონტროლეთ კატალოგის მარაგები, დეპარტამენტის უფლებამოსილება, ლიმიტები და მოთხოვნების შესრულება ერთი პანელიდან.',
      },
      {
        num: '06',
        title: 'ორგანიზაციული ჩართულობის ტენდენციების მონიტორინგი',
        description:
          'დააკვირდით დეპარტამენტების ჩართულობასა და ბენეფიტების გამოყენებას თანამშრომელთა კონფიდენციალურობის დაცვით.',
      },
      {
        num: '07',
        title: 'ბიუჯეტებისა და დამტკიცების წესების დაწესება',
        description:
          'განსაზღვრეთ თვიური ბიუჯეტის ლიმიტები, დააფიქსირეთ რეალური ხარჯები და მოითხოვეთ მფლობელის დამტკიცება ფინანსურ ბენეფიტებზე.',
      },
      {
        num: '08',
        title: 'გუნდური ჩართულობა ბიზნესის მიერ განსაზღვრული მიზნებით',
        description:
          'შექმენით გუნდური ფოკუსის მიზნები (Focus Goals) და სურვილისამებრ ჩართეთ გუნდური აღიარება.',
      },
    ],
    primaryCta: 'ბიზნეს ანგარიშის შექმნა',
    secondaryCta: 'ფასების ნახვა',
    sideImageAlt: 'კორპორაციული პლანშეტი, სტილუსი და ტყავის პორტფელი მუქ ქვის მაგიდაზე',
  },
  benefitsGallery: {
    eyebrow: 'კორპორაციული ბენეფიტებისა და წახალისების კატალოგი',
    headline: 'რეალური ჯილდოები, რომლებსაც თანამშრომლები აფასებენ.',
    subtitle:
      'თითოეული კომპანია აწყობს საკუთარ დახურულ კატალოგს 8 პროფესიულ კატეგორიაში. ყველა ბარათზე მკაფიოდ ჩანს FocusCoins-ის ღირებულება, ხელმისაწვდომობა, უფლებამოსილება და პირობები.',
    complianceNote:
      'კორპორაციული კატალოგის საილუსტრაციო მაგალითები. რეალურ ბენეფიტებს, მარაგს, FocusCoins ტარიფებსა და ვაუჩერებს ამტკიცებს თავად დამსაქმებელი.',
    browseCta: 'ბენეფიტების ცენტრის გახსნა',
    coinsUnit: 'FocusCoins',
    availabilityLabel: 'ხელმისაწვდომობა',
    eligibilityLabel: 'უფლებამოსილება',
    conditionsLabel: 'პირობები',
    items: [
      {
        id: 'cat-gift-cards',
        imageUrl: CORPORATE_REWARD_IMAGES.giftCards,
        category: 'სასაჩუქრე ბარათები',
        title: 'სავაჭრო, რესტორნისა და გასართობი ვაუჩერები',
        description:
          'ბრენდ-ნეიტრალური კორპორაციული სასაჩუქრე ბარათები და ვაუჩერები დამსაქმებლის მიერ დამტკიცებული პროგრამის ფარგლებში.',
        sampleCoins: 450,
        availability: 'კომპანიის მარაგით',
        eligibility: 'ყველა უფლებამოსილი თანამშრომელი',
        redemptionCondition: 'ციფრული ვაუჩერი გაიცემა HR ვერიფიკაციის შემდეგ.',
      },
      {
        id: 'cat-financial',
        imageUrl: CORPORATE_REWARD_IMAGES.financialIncentives,
        category: 'ფინანსური წახალისება',
        title: 'დამტკიცებული შედეგების პრემია',
        description:
          'ერთჯერადი ფინანსური აღიარება ან წახალისების ჯილდო, რომელიც დამტკიცებულია უშუალოდ ბიზნესის მფლობელის მიერ.',
        sampleCoins: 900,
        availability: 'კვარტალური ბიუჯეტით',
        eligibility: 'აქტიური სრულგანაკვეთიანი თანამშრომლები',
        redemptionCondition: 'საჭიროებს ბიზნესის მფლობელის დამტკიცებას; გაიცემა ხელფასთან ერთად.',
      },
      {
        id: 'cat-technology',
        imageUrl: CORPORATE_REWARD_IMAGES.technologyAudioWatch,
        category: 'ტექნოლოგია',
        title: 'ANC ყურსასმენები, სმარტსაათი და უსადენო ყურსასმენები',
        description:
          'პრემიუმ ხმაურის დამხშობი ყურსასმენები, სმარტსაათები, უსადენო ყურსასმენები და პლანშეტები კომფორტული მუშაობისთვის.',
        sampleCoins: 680,
        availability: 'შეზღუდული მარაგი',
        eligibility: 'უფლებამოსილი დეპარტამენტები',
        redemptionCondition: 'გაიცემა კომპანიის IT და ოპერაციების გუნდის მეშვეობით.',
      },
      {
        id: 'cat-dining',
        imageUrl: CORPORATE_REWARD_IMAGES.fineDining,
        category: 'რესტორნები და კვება',
        title: 'პრემიუმ რესტორნის ვაუჩერი და ვახშამი',
        description:
          'მაღალი კლასის რესტორნების ვაუჩერები, საღამოს კულინარიული გამოცდილება და კვების ყოველთვიური ბიუჯეტი.',
        sampleCoins: 420,
        availability: 'თვიური ლიმიტით',
        eligibility: 'ყველა აქტიური თანამშრომელი',
        redemptionCondition: 'გაიცემა დამსაქმებლის მიერ დამტკიცებული რესტორნის ვაუჩერის სახით.',
      },
      {
        id: 'cat-travel',
        imageUrl: CORPORATE_REWARD_IMAGES.travelExperiences,
        category: 'მოგზაურობა და გამოცდილებები',
        title: 'ბუტიკ-სასტუმრო და შაბათ-კვირის დასვენება',
        description:
          'სასტუმროს ვაუჩერები, შაბათ-კვირის მოგზაურობა და პრემიუმ გამოცდილებები გამორჩეული კვარტალური შედეგებისთვის.',
        sampleCoins: 840,
        availability: 'სეზონური განაწილება',
        eligibility: 'დამტკიცებული სტაჟის მიხედვით',
        redemptionCondition: 'შეთანხმება HR გუნდთან მინიმუმ 14 დღით ადრე.',
      },
      {
        id: 'cat-wellness',
        imageUrl: CORPORATE_REWARD_IMAGES.wellnessSpaFitness,
        category: 'ველნესი და სპა',
        title: 'სპა ცენტრი და ფიტნეს კლუბის აბონემენტი',
        description:
          'ფიტნეს დარბაზის წევრობა, სპა პროცედურები და ველნეს ვაუჩერები ჯანსაღი სამუშაო რიტმის მხარდასაჭერად.',
        sampleCoins: 320,
        availability: 'თვიური აბონემენტი',
        eligibility: 'ყველა აქტიური თანამშრომელი',
        redemptionCondition: 'დასტურდება კომპანიის ველნეს პროგრამის ადმინისტრატორის მიერ.',
      },
      {
        id: 'cat-prof-dev',
        imageUrl: CORPORATE_REWARD_IMAGES.professionalDevelopment,
        category: 'პროფესიული განვითარება',
        title: 'ტრენინგები, სერტიფიკატები და კონფერენციები',
        description:
          'დამსაქმებლის მიერ დაფინანსებული ბიუჯეტი აკრედიტებული კურსების, სერტიფიკაციისა და პროფესიული კონფერენციებისთვის.',
        sampleCoins: 520,
        availability: 'კვარტალური კრედიტი',
        eligibility: 'ყველა უფლებამოსილი თანამშრომელი',
        redemptionCondition: 'წარადგინეთ კურსის რეგისტრაცია ან ინვოისი L&D გუნდთან.',
      },
      {
        id: 'cat-time-flex',
        imageUrl: CORPORATE_REWARD_IMAGES.timeFlexibility,
        category: 'დრო და მოქნილობა',
        title: 'დამტკიცებული ადრეული გასვლა და მოქნილი დღე',
        description:
          'არაფულადი პრივილეგიის ბარათები დამატებითი ანაზღაურებადი დროის, ადრეული გასვლის ან მოქნილი სამუშაო დღისთვის.',
        sampleCoins: 360,
        availability: 'გუნდის გრაფიკის მიხედვით',
        eligibility: 'მენეჯერისა და მფლობელის დამტკიცებით',
        redemptionCondition: 'საჭიროებს მფლობელის პოლიტიკურ დამტკიცებას და 48 საათით ადრე შეთანხმებას.',
      },
    ],
  },
  pricingSection: {
    headline: 'გამჭვირვალე B2B ლიცენზირება ნებისმიერი ზომის გუნდისთვის',
    subtitle:
      'Starter, Growth და Enterprise პაკეტები პროგნოზირებადი ფასებით და 15%-იანი წლიური დანაზოგით.',
    seatsLabel: 'აქტიური თანამშრომლების სავარაუდო რაოდენობა',
    upToSeatsPrefix: 'მდე',
    seatsSuffix: 'ადგილი',
    perMonthShort: '/თვე',
    perMonthLong: '/ თვე',
    includedSummaryPrefix:
      'მოიცავს ორგანიზაციულ ანალიტიკას, ფოკუსის მიზნებს, ბენეფიტების ცენტრს, როლების მართვას და',
    includedSummarySuffix: 'ძირითად ადგილს.',
    viewFullPricingBtn: 'სრული ფასების ნახვა',
  },
  faqSection: {
    headline: 'ხშირად დასმული კითხვები კონფიდენციალურობაზე',
    items: [
      {
        question: 'იწერს თუ არა FOCUS Rewards ეკრანს, კლავიატურას ან ვებკამერას?',
        answer:
          'არა. ინვაზიური თვალთვალი აკრძალულია როგორც არქიტექტურულად, ისე პოლიტიკით. სისტემა ამოწმებს მხოლოდ მიზანმიმართულ ფოკუს სესიებს.',
      },
      {
        question: 'რას ხედავენ ბიზნესის მფლობელები და მენეჯერები ანალიტიკაში?',
        answer:
          'D-3.08 კონფიდენციალურობის წესით ხელმძღვანელობა ხედავს მხოლოდ აგრეგირებულ დეპარტამენტულ ჩართულობას, ბენეფიტების მოხმარებას და ბიუჯეტს.',
      },
      {
        question: 'როგორ კონტროლდება ჯილდოების ბიუჯეტი და ფინანსური ბენეფიტები?',
        answer:
          'ბიზნესის მფლობელი ადგენს FocusCoins-ის წესებს, თვიურ ბიუჯეტის ლიმიტებს, ერთ თანამშრომელზე შეზღუდვებს და ფინანსური/დროის ბენეფიტების დამტკიცებას.',
      },
    ],
    demoHeading: 'მოითხოვეთ კორპორაციული პილოტი',
    demoSubtitle:
      'გაგვიზიარეთ თქვენი კომპანიის ინფორმაცია და ჩვენი გუნდი დაგეხმარებათ სამუშაო სივრცისა და ბენეფიტების კატალოგის გამართვაში.',
    workEmailLabel: 'სამუშაო ელფოსტა',
    companyNameLabel: 'კომპანიის სახელი',
    companySizeLabel: 'კომპანიის ზომა',
    employeesSuffix: 'თანამშრომელი',
  },
  footerSubtitle: 'კორპორაციული ფოკუსისა და თანამშრომელთა ბენეფიტების პლატფორმა',
};

export const PUBLIC_LANDING_COPY: Record<LocaleCode, PublicLandingCopy> = {
  en: EN_LANDING,
  he: HE_LANDING,
  ka: KA_LANDING,
};
