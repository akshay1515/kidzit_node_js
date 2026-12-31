import type { JourneyMode, ScreenId } from '../app/types';

export interface SectionInfoItem {
  id: ScreenId;
  title: string;
  category: string;
  summary: string;
  howToUse: string[];
  tip?: string;
}

export const APP_CONTENT_SCREENS: ReadonlyArray<ScreenId> = [
  'home',
  'calendar',
  'tools',
  'profile',
  'water_tracker',
  'kick_meter',
  'contraction_timer',
  'diary',
  'checklist',
  'audio_library',
  'announcements',
  'vitals',
  'report_vault',
  'doctor_summary',
  'companion',
  'memory_book',
  'community',
  'teleconsults',
  'baby_log',
  'vaccines',
  'mood_checkin',
  'plans',
  'checkout',
  'payment_success',
  'partner_sync',
  'reminders',
  'language',
  'health_sync',
  'privacy',
];

const SECTION_INFO_MAP: Partial<Record<ScreenId, SectionInfoItem>> = {
  home: {
    id: 'home',
    title: 'Pregnancy Home',
    category: 'Daily Overview',
    summary:
      'Your calm daily snapshot showing your current week, baby’s growth milestone, daily audio story, hydration, kick count, and upcoming visit at a glance.',
    howToUse: [
      'Check the trimester progress bar at the top to see how many days remain until your due date.',
      'Tap the play button on Today’s Womb Story or Evening Reflection to listen right away.',
      'Use Quick Log, + 250 ml hydration, or the Kicks card to jump straight into daily tracking.',
      'Tap the bell icon for announcements or your profile photo for account settings.',
    ],
    tip: 'You can switch between Pregnancy, Cycle, Partner, and Postpartum preview views from the menu.',
  },
  calendar: {
    id: 'calendar',
    title: 'Calendar & Schedule',
    category: 'Planning',
    summary:
      'Keep prenatal appointments, ultrasound scans, reminders, and personal milestones organized in one peaceful timeline.',
    howToUse: [
      'Switch between Month and Upcoming views using the tabs at the top.',
      'Tap any date in the calendar grid to see events scheduled for that day.',
      'Tap Add Event to save a new appointment, class, or reminder with date, time, and notes.',
      'Tap Edit Dates whenever you need to update your key journey dates.',
    ],
    tip: 'Upcoming scan dates also surface automatically on your Home dashboard so you never miss them.',
  },
  tools: {
    id: 'tools',
    title: 'Care & Tools',
    category: 'Toolkit',
    summary:
      'Your central hub for every tracker, clinical log, journal, audio library, community circle, and preparation checklist.',
    howToUse: [
      'Tap the search bar to quickly filter tools by name—for example “water”, “kick”, or “vault”.',
      'Use the featured Kick Meter and Water Log cards at the top for fast everyday access.',
      'Browse Body & Clinical and Mind, Preparation & Care to open specialized features.',
      'Tap the three-dot menu in the top corner for instant shortcuts or the Quick Log sheet.',
    ],
    tip: 'Each tool keeps its own dedicated guide—tap the info icon inside any screen to learn more.',
  },
  profile: {
    id: 'profile',
    title: 'Profile & Settings',
    category: 'Account',
    summary:
      'Manage your personal details, active journey mode, partner sharing, reminders, language, connected health apps, and privacy controls.',
    howToUse: [
      'Tap Edit on your profile card to update your display name or phone number.',
      'Open Partner Sync, Reminders, Language, or Connected Health to customize your experience.',
      'Review Membership & Plans to explore premium clinical tools and family features.',
      'Visit Privacy & Security anytime to control encryption and data preferences.',
    ],
    tip: 'All edits save immediately so your Home greeting and reports always stay accurate.',
  },
  water_tracker: {
    id: 'water_tracker',
    title: 'Water Tracker',
    category: 'Daily Wellness',
    summary:
      'Track your daily hydration with a visual 250 ml pouring glass, daily cup goal, and a 7-day trend chart to help you stay steadily hydrated.',
    howToUse: [
      'Tap the interactive water glass or the + Drink 1 Glass button to pour and log 250 ml.',
      'Watch Today’s glasses fill from bottom to top; anything past 8 shows as +1, +2 extra.',
      'Wait for a pour animation to finish before logging the next glass, or tap Undo to remove one.',
      'Hover over bars in Last 7 Days to inspect each day’s total and track your weekly average.',
    ],
    tip: 'Sipping steadily through the morning and afternoon makes reaching 8 glasses effortless.',
  },
  kick_meter: {
    id: 'kick_meter',
    title: 'Kick Meter',
    category: 'Baby Monitoring',
    summary:
      'Count baby movements, flutters, and kicks during quiet sessions to build a calm baseline you can share with your doctor.',
    howToUse: [
      'Sit comfortably on your side or relax with a glass of cool water before starting.',
      'Tap the sculpted baby foot each time you feel a kick, roll, or distinct flutter.',
      'Watch the counter update and the calm progress bar fill toward 10 kicks.',
      'When finished, tap Save session to add it to Recent Sessions, or Reset to start fresh.',
    ],
    tip: 'Count after a meal or in the evening when baby is often most active.',
  },
  contraction_timer: {
    id: 'contraction_timer',
    title: 'Contraction Timer',
    category: 'Labor Preparation',
    summary:
      'Time the duration and frequency of contractions accurately so you can spot patterns and share clear timings with your care team.',
    howToUse: [
      'Tap Start as soon as you feel a contraction begin.',
      'Tap Stop when the contraction eases to record its duration and interval automatically.',
      'Log the intensity level (Mild, Moderate, or Strong) to track how labor progresses.',
      'Review recent entries below to check how close together contractions are arriving.',
    ],
    tip: 'Contact your care team promptly if contractions become regular and stronger—or whenever something feels off.',
  },
  diary: {
    id: 'diary',
    title: 'Daily Diary',
    category: 'Reflection',
    summary:
      'A private journal to capture feelings, symptoms, gratitude notes, and small memories throughout your journey.',
    howToUse: [
      'Choose a mood tag that best matches how you’re feeling today.',
      'Write a short title and reflection note in the entry editor.',
      'Tap Save entry to add your memory safely to your chronological journal feed.',
      'Scroll back anytime to reread past entries and notice how your week unfolded.',
    ],
    tip: 'Even a two-sentence note once a day becomes a treasured keepsake in your Memory Book.',
  },
  checklist: {
    id: 'checklist',
    title: 'Hospital Checklist',
    category: 'Preparation',
    summary:
      'Organize everything you need for labor, baby, partner, and important paperwork so packing feels calm and complete.',
    howToUse: [
      'Filter items by Mom, Baby, Partner, or Documents using the category selector.',
      'Tap any item row to check it off as packed and watch your progress update live.',
      'Use Add Item to include personal essentials, snacks, or clinic-specific requests.',
      'Review the Documents section early so insurance cards and lab reports are ready to go.',
    ],
    tip: 'Aim to have your hospital bag mostly packed around Week 34–36 for peace of mind.',
  },
  audio_library: {
    id: 'audio_library',
    title: 'Audio Library',
    category: 'Garbh Sanskar',
    summary:
      'Listen to soothing prayers, breathing exercises, sleep soundscapes, trimester reflections, and gentle yoga guidance.',
    howToUse: [
      'Browse tracks by category tabs such as Prayers, Breathing, Sleep, or Yoga.',
      'Tap any track’s play button to listen immediately—it keeps playing via the mini-player.',
      'Use the mini-player at the bottom of the screen to pause or jump back into the library.',
      'Check offline-ready tracks for quiet moments without mobile data.',
    ],
    tip: 'Short 5-minute breathing tracks before bed can ease tension and improve sleep quality.',
  },
  announcements: {
    id: 'announcements',
    title: 'Announcements',
    category: 'Sharing',
    summary:
      'Create and share warm milestone cards and celebration announcements with family and close friends.',
    howToUse: [
      'Browse the curated milestone card templates on screen.',
      'Tap any card to preview details, customize your note, or prepare it for sharing.',
      'Use the Share action to send your update smoothly when you’re ready.',
    ],
    tip: 'Save special announcement cards as milestones before posting or messaging family.',
  },
  vitals: {
    id: 'vitals',
    title: 'Health & Vitals',
    category: 'Body & Clinical',
    summary:
      'Log and visualize your Weight, Blood Pressure, and Blood Sugar trends over time with interactive charts and quick summary stats.',
    howToUse: [
      'Switch between Weight, Blood Pressure, and Blood Sugar using the sliding pill tabs.',
      'Hover or tap any point on the chart to view its exact reading, date, and highlight its log row.',
      'Check the Low, Average, and High strip beneath the chart—and watch the 95 target line for sugar.',
      'Tap Log Reading to record a new measurement and watch the trend curve redraw live.',
    ],
    tip: 'Tap Doctor PDF next to Recent Logs whenever you want a clean visit summary for your OB/GYN.',
  },
  report_vault: {
    id: 'report_vault',
    title: 'Report Vault',
    category: 'Body & Clinical',
    summary:
      'Store ultrasounds, lab reports, and prescriptions neatly in one searchable, encrypted folder ready for every appointment.',
    howToUse: [
      'Type in the search bar to find reports by title, clinic, or test type.',
      'Use the filter pills (All, Ultrasounds, Lab Reports, Prescriptions) to narrow the list.',
      'Tap any report card to open your Doctor Visit Summary view.',
      'Tap Upload PDF / Photo to add a new scan, blood panel, or prescription record.',
    ],
    tip: 'Keeping every scan chronological saves time during clinic visits and second opinions.',
  },
  doctor_summary: {
    id: 'doctor_summary',
    title: 'Doctor Visit Summary',
    category: 'Body & Clinical',
    summary:
      'A printable one-page clinical snapshot combining recent vitals, kick averages, hydration, attached reports, and questions for your doctor.',
    howToUse: [
      'Review Recent Vitals, Avg Kick Session, and Daily Hydration before stepping into your visit.',
      'Confirm that the right ultrasounds and lab reports appear under Attached Reports.',
      'Check Questions to Ask Your Doctor so nothing slips your mind in the appointment.',
      'Tap Share PDF or Export / Print PDF to send or print a clean copy.',
    ],
    tip: 'Add questions throughout the week right after noticing symptoms so your visits stay focused.',
  },
  companion: {
    id: 'companion',
    title: 'KidzIt Companion',
    category: 'Guided Support',
    summary:
      'Browse calm, week-by-week pregnancy guidance, common symptom tips, and thoughtful questions answered for your current stage.',
    howToUse: [
      'Pick a suggested topic card or explore curated tips tailored to your current week.',
      'Tap any question or article card to read clear, reassuring guidance.',
      'Save helpful reminders or bring follow-up questions to your next doctor visit.',
    ],
    tip: 'General wellness tips never replace personalized advice from your OB/GYN or midwife.',
  },
  memory_book: {
    id: 'memory_book',
    title: 'Keepsake Memory Book',
    category: 'Memories',
    summary:
      'A curated 40-week keepsake gathering ultrasound moments, diary highlights, and milestone cards into one story.',
    howToUse: [
      'Scroll through your weekly timeline cards to revisit special moments and notes.',
      'Tap any highlight card to inspect its full memory details.',
      'Keep adding diary reflections and milestone cards to enrich your book over time.',
    ],
    tip: 'Small everyday moments—like cravings or baby’s first hiccups—often become favorites to reread.',
  },
  community: {
    id: 'community',
    title: 'Birth-Month Circle',
    category: 'Community',
    summary:
      'Connect warmly with parents on the same due-month timeline to swap experiences, encouragement, and practical tips.',
    howToUse: [
      'Browse topics and recent posts shared by parents in your circle.',
      'Tap a post to read replies or react with warm encouragement.',
      'Use the New Post button to ask a question or share a small milestone.',
    ],
    tip: 'Keep personal medical records private and check with your doctor on clinical symptoms.',
  },
  teleconsults: {
    id: 'teleconsults',
    title: 'Expert Consults',
    category: 'Care Team',
    summary:
      'Schedule or join video sessions with OB/GYNs, nutritionists, lactation specialists, and prenatal yoga guides.',
    howToUse: [
      'Browse available specialists by focus area and check upcoming time slots.',
      'Tap a specialist card to inspect their credentials and available consult times.',
      'Book or confirm your session and keep your Doctor Visit Summary handy before joining.',
    ],
    tip: 'Jot down 2–3 key questions beforehand to make the most of every consultation.',
  },
  baby_log: {
    id: 'baby_log',
    title: 'Baby Log',
    category: 'Postpartum & Baby',
    summary:
      'Record your newborn’s feedings, diaper changes, and sleep stretches effortlessly so daily rhythms are easy to spot.',
    howToUse: [
      'Switch between Feed, Diaper, and Sleep options to log the latest activity.',
      'Add a quick note (like side, duration, or mood) so patterns stay clear.',
      'Review the chronological log feed below to know when the last feed or nap happened.',
    ],
    tip: 'Simple logs are especially helpful during pediatrician visits in the first few months.',
  },
  vaccines: {
    id: 'vaccines',
    title: 'Vaccines & Growth',
    category: 'Postpartum & Baby',
    summary:
      'Follow your baby’s immunization schedule alongside key weight, length, and head circumference milestones.',
    howToUse: [
      'Toggle between Vaccines and Growth views at the top of the screen.',
      'Check upcoming immunizations and mark completed doses with dates.',
      'Switch to Growth to review percentile highlights and measurement check-ins.',
    ],
    tip: 'Bring your updated vaccine checklist to each well-baby pediatric checkup.',
  },
  mood_checkin: {
    id: 'mood_checkin',
    title: 'Mood Check-in',
    category: 'Emotional Wellness',
    summary:
      'A gentle space to pause, name how you’re feeling emotionally, and notice whether you could use extra rest or support.',
    howToUse: [
      'Tap the mood icon that reflects how today feels—Heavy, Tired, Okay, Calm, or Happy.',
      'Answer the short support prompt honestly without judgment.',
      'Save your check-in so you can reflect on emotional patterns week by week.',
    ],
    tip: 'If heavy feelings linger for more than two weeks, reach out to your partner or doctor—support helps.',
  },
  plans: {
    id: 'plans',
    title: 'Membership & Plans',
    category: 'Account',
    summary:
      'Compare Essential and Complete plans, billing durations, and the clinical, partner, and keepsake tools included in each.',
    howToUse: [
      'Choose a billing cycle (1, 3, or 9 months) to compare savings and monthly pricing.',
      'Tap either plan card to inspect everything unlocked and select your preferred tier.',
      'Continue to Checkout when ready—you can cancel anytime.',
    ],
    tip: 'The 9-month journey option offers the lowest monthly cost across your full pregnancy.',
  },
  checkout: {
    id: 'checkout',
    title: 'Checkout',
    category: 'Account',
    summary:
      'Review your selected membership plan, billing duration, and payment method before confirming your upgrade.',
    howToUse: [
      'Double-check the plan name, duration, and total shown in the summary card.',
      'Pick your preferred payment method and review renewal terms.',
      'Tap Pay / Confirm to activate your membership right away.',
    ],
    tip: 'This preview simulates checkout safely so no real charge is made.',
  },
  payment_success: {
    id: 'payment_success',
    title: 'Confirmation Receipt',
    category: 'Account',
    summary:
      'Your membership confirmation screen displaying your transaction ID, active plan title, and validity period.',
    howToUse: [
      'Review your Transaction ID and validity date for your records.',
      'Tap Done to return to your dashboard with all included tools unlocked.',
    ],
  },
  partner_sync: {
    id: 'partner_sync',
    title: 'Partner Sync',
    category: 'Sharing',
    summary:
      'Share key milestones, appointment dates, and gentle care reminders with your partner so you move through every week together.',
    howToUse: [
      'Toggle sharing preferences for appointments, milestones, or daily support tips.',
      'Copy or send the invite link to connect your partner’s view.',
      'Adjust privacy toggles anytime to decide what stays personal vs shared.',
    ],
    tip: 'Partners receive calm, actionable suggestions rather than overwhelming clinical alerts.',
  },
  reminders: {
    id: 'reminders',
    title: 'Reminders',
    category: 'Settings',
    summary:
      'Customize gentle nudges for prenatal vitamins, hydration, kick counting, appointments, and evening reflections.',
    howToUse: [
      'Toggle each reminder switch on or off depending on what supports your routine.',
      'Tap reminder times to match your natural morning, afternoon, or bedtime schedule.',
      'Keep only the nudges that feel helpful so notifications stay calm and uncluttered.',
    ],
    tip: 'Pairing vitamins with a regular meal makes reminders even easier to keep.',
  },
  language: {
    id: 'language',
    title: 'Choose Language',
    category: 'Settings',
    summary:
      'Pick the display language that feels most natural and comfortable for reading daily guidance and trackers.',
    howToUse: [
      'Tap any listed language option to select it.',
      'Confirm your choice to apply it across navigation and key wellness prompts.',
    ],
    tip: 'You can change your language anytime without losing saved logs or reports.',
  },
  health_sync: {
    id: 'health_sync',
    title: 'Connected Health',
    category: 'Settings',
    summary:
      'Link Google Health Connect or Apple Health for seamless two-way sync of weight and wellness vitals.',
    howToUse: [
      'Tap Connect beside Google Health Connect or Apple Health to enable syncing.',
      'Once connected, tap Sync anytime to refresh your latest measurements in Health & Vitals.',
    ],
    tip: 'Disconnecting pauses future imports while keeping your previously logged readings safe.',
  },
  privacy: {
    id: 'privacy',
    title: 'Privacy & Security',
    category: 'Settings',
    summary:
      'Control how your private journal entries, medical reports, and account details are protected and shared.',
    howToUse: [
      'Review encryption and lock settings to keep sensitive health data protected.',
      'Adjust data-sharing switches according to your comfort level.',
      'Check export or account controls whenever you want a copy of your records.',
    ],
    tip: 'Your medical reports and diary entries are always private by default.',
  },
};

export function getSectionInfo(screen: ScreenId, mode: JourneyMode): SectionInfoItem | null {
  const base = SECTION_INFO_MAP[screen];
  if (!base) return null;

  if (screen === 'home') {
    if (mode === 'cycle') {
      return {
        ...base,
        title: 'Cycle Dashboard',
        summary:
          'A visual 28-day cycle wheel showing where you are in your cycle, your predicted next period, daily quick check-ins, and a phase-based insight.',
        howToUse: [
          'Read the colored ring segments: Coral = Period days, Amber = Safe/luteal lower-chance days, Sage green = Fertile window, and Deep olive = Ovulation peak.',
          'The white dot on the ring marks your current cycle day, while the center text explains today’s phase and conception chance.',
          'Tap Log Period to record or update a date and flow intensity (Light, Medium, or Heavy). This updates your Cycle Day and Calendar automatically.',
          'Use Quick Check-in pills (Energy, Mood, Symptoms) to note how you feel today, or tap the bell icon for cycle reminders.',
        ],
        tip: 'Switch to the Calendar tab anytime to view past logged period days and dashed predicted dates for upcoming months.',
      };
    }
    if (mode === 'partner') {
      return {
        ...base,
        title: 'Partner Dashboard',
        summary:
          'Your supportive daily guide showing how to care for your partner this week, upcoming milestones, and simple helpful gestures.',
        howToUse: [
          'Check the week badge at the top to stay aligned with every stage of pregnancy.',
          'Read today’s suggested support cards for practical ways to help out.',
          'Tap the bell icon to manage Partner Sync and shared appointment alerts.',
        ],
      };
    }
    if (mode === 'postpartum') {
      return {
        ...base,
        title: 'Postpartum & Baby Home',
        summary:
          'A calm daily rhythm for your newborn’s weekly milestones, feeds, sleep, diapers, and your own emotional check-in.',
        howToUse: [
          'Read the weekly milestone card to see what developmental leaps are emerging.',
          'Tap any tile in Today’s Rhythm to jump straight into Baby Log, Vaccines, or Mood Check-in.',
          'Visit Growth in the navigation bar to review immunizations and percentiles.',
        ],
      };
    }
  }

  if (screen === 'calendar' && mode === 'postpartum') {
    return {
      ...base,
      title: 'Growth & Milestones',
      summary:
        'Follow your baby’s upcoming vaccines, pediatrician checkups, and key growth measurements week by week.',
      howToUse: [
        'Toggle between Vaccines and Growth views to check immunizations and percentiles.',
        'Check completed milestones and upcoming appointments so nothing gets missed.',
        'Log new measurements right after each well-baby clinic visit.',
      ],
    };
  }

  return base;
}
