/**
 * Keston UI's own words in English: what its components say and announce
 * (button names, screen reader text, empty and error messages). Apps add
 * these to their vue-i18n messages (see `createKestonI18n`) and keep their
 * own under other keys.
 *
 * To add a language, copy this object, translate the values and give it to
 * `createKestonI18n` under its code, e.g. `{ en, cy }`. Keep the keys and
 * the `{placeholders}` as they are.
 */
export const en = {
  ui: {
    age: {
      born: 'Born {date}',
      birthdayToday: 'Birthday today',
      birthdayTomorrow: 'Birthday tomorrow',
      birthdayInDays: 'Birthday in {days} days'
    },
    emojiPicker: {
      search: 'Search emoji',
      searchPlaceholder: 'Find the perfect emoji',
      results: 'Search results',
      noResults: 'No emoji found',
      loading: 'Loading emoji',
      backspace: 'Delete',
      recent: 'Frequently used',
      skinTone: 'Skin tone',
      skins: ['Default', 'Light', 'Medium-light', 'Medium', 'Medium-dark', 'Dark'],
      categoriesLabel: 'Emoji categories',
      categories: {
        people: 'People',
        nature: 'Nature',
        food: 'Food',
        activities: 'Activities',
        travel: 'Travel',
        objects: 'Objects',
        symbols: 'Symbols',
        flags: 'Flags'
      }
    },
    typingIndicator: {
      one: '{a} is typing…',
      two: '{a} and {b} are typing…',
      three: '{a}, {b} and {c} are typing…',
      many: 'Several people are typing…'
    },
    audioPlayer: {
      play: 'Play',
      pause: 'Pause',
      cancel: 'Stop loading',
      seek: 'Position',
      position: '{current} of {total}',
      // Start with what the button shows, so voice control ("click 1.5×") finds it.
      speed: '{rate} speed',
      failed: "Couldn't play this recording",
      trimStart: 'Start',
      trimEnd: 'End'
    },
    imageCropper: {
      label: 'Crop picture',
      hint: 'Drag the picture to move it, and drag the corners or edges of the crop area to crop. With the keyboard, the arrow keys move the picture, and plus and minus zoom.',
      area: 'Crop area',
      areaHint: 'The arrow keys move the crop area. Shift and the arrow keys make it bigger or smaller.',
      zoom: 'Zoom',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      reset: 'Start again',
      status: '{width} by {height} pixels, zoom {zoom}',
      loading: 'Loading picture',
      failed: "Couldn't load this picture"
    },
    appShell: {
      menu: 'Menu',
      expandSidebar: 'Expand sidebar',
      expandSidebarNew: 'Expand sidebar, something new',
      collapseSidebar: 'Collapse sidebar'
    },
    avatar: {
      account: 'Account: {name}',
      accountWithInitials: '{initials}, account: {name}'
    },
    avatarGroup: {
      people: 'no people | 1 person | {count} people',
      more: '{count} more: {names}'
    },
    breadcrumb: { label: 'Breadcrumb' },
    calendar: {
      previousMonth: 'Previous month',
      nextMonth: 'Next month',
      previousYear: 'Previous year',
      nextYear: 'Next year',
      previousYears: 'Previous years',
      nextYears: 'Next years',
      // Start with what the button shows, so voice control ("click June") finds it.
      chooseMonth: '{month}, choose month',
      chooseYear: '{year}, choose year'
    },
    changeIndicator: { changed: 'Changed from {from} to {to}' },
    chart: { category: 'Category', showTable: 'Show as table', hideTable: 'Hide table' },
    chip: { remove: 'Remove' },
    appLauncher: { label: 'Keston apps' },
    footer: {
      label: 'Help and legal',
      version: 'Version {version}',
      build: 'Build {build}',
      copyright: '© {years} {holder}'
    },
    formField: { about: 'About {label}' },
    header: {
      menu: 'Menu',
      menuNew: 'Menu, something new',
      signIn: 'Sign in',
      account: 'Account: {name}',
      accountWithInitials: '{initials}, account: {name}',
      accountSettings: 'Account settings',
      switchAccount: 'Switch account',
      signOut: 'Sign out'
    },
    input: {
      maxLength: 'Must be {count} characters or fewer',
      minLength: 'Must be at least {count} characters'
    },
    inputCode: { character: 'Character {n} of {total}' },
    inputDate: {
      openCalendar: 'Open calendar',
      enterDate: 'Enter a date like {example}'
    },
    inputPassword: {
      capsLock: 'Caps Lock is on',
      show: 'Show password'
    },
    inputRichText: {
      formattingFor: 'Formatting for {label}',
      bold: 'Bold',
      italic: 'Italic',
      underline: 'Underline',
      link: 'Link',
      linkAddress: 'Link address',
      addLink: 'Add link',
      updateLink: 'Update link',
      removeLink: 'Remove link',
      linkInvalid: 'Enter an address starting with https://, mailto: or tel:'
    },
    alert: { info: 'Information', success: 'Success', warning: 'Warning', error: 'Error', dismiss: 'Dismiss' },
    fileUpload: {
      chooseFile: 'Choose a file',
      chooseFiles: 'Choose files',
      dropFile: 'Drop a file here, or choose one.',
      dropFiles: 'Drop files here, or choose them.'
    },
    confirmDialog: { confirm: 'Confirm', cancel: 'Cancel' },
    asyncState: { error: "Couldn't load this", retry: 'Try again' },
    languageSwitcher: { label: 'Language' },
    themeSwitcher: {
      label: 'Appearance',
      mode: 'Mode',
      light: 'Light',
      dark: 'Dark',
      system: 'Match device',
      systemShort: 'System',
      more: 'More',
      slideoverDescription: 'Choose light or dark mode and a colour theme. Shared across every Keston app.',
      palette: 'Theme',
      palettes: {
        default: 'Default',
        midnight: 'Midnight',
        ocean: 'Ocean',
        forest: 'Forest',
        sunset: 'Sunset',
        rose: 'Rose',
        pink: 'Pink',
        purple: 'Purple',
        monochrome: 'Monochrome'
      }
    },
    notifications: {
      title: 'Notifications',
      region: 'Notification',
      hotkeyRegion: 'Notifications ({hotkey})',
      notifications: 'notifications',
      empty: 'You’re all caught up.',
      withUnread: '{label}, {count} unread',
      dismiss: 'Dismiss: {title}',
      close: 'Close: {title}',
      clearAll: 'Clear all',
      more: '+{count} more'
    },
    pageHeader: {
      actions: '{title} actions',
      moreActions: 'More actions'
    },
    progress: { stepOf: 'Step {current} of {total}', backTo: 'Back to step {current}: {name}' },
    select: {
      choose: 'Choose…',
      search: 'Search…',
      noMatches: 'No matches',
      showOptions: 'Show options',
      remove: 'Remove {name}'
    },
    sidebar: {
      main: 'Main',
      backFrom: 'Back from {name}',
      expand: 'Expand sidebar',
      collapse: 'Collapse sidebar'
    },
    contextMenu: {
      /** The drawer's name when press and hold opens it on a phone. */
      title: 'Options',
      /** Back from a second level (e.g. Mute's) to the first. */
      back: 'Back'
    },
    drawer: {
      /** The handle, at the lower height. */
      taller: 'Make taller',
      /** The handle, at full height. */
      shorter: 'Make shorter'
    },
    slideover: {
      close: 'Close',
      cancel: 'Cancel',
      previous: 'Previous',
      next: 'Next',
      finish: 'Finish',
      steps: 'Steps',
      stepOf: 'Step {current} of {total}: {name}',
      /** Shown under the title, e.g. "Step 1 of 3 – Name". */
      stepHeading: 'Step {current} of {total} – {name}',
      /** Closing with unsaved changes (`unsavedChanges`). */
      discardTitle: 'Discard changes?',
      discardDescription: "What you've changed here won't be saved.",
      discard: 'Discard',
      keepEditing: 'Keep editing'
    },
    spinner: { loading: 'Loading' },
    statTile: { up: 'Up', down: 'Down', flat: 'No change' },
    steps: {
      stepOf: 'Step {current} of {total}',
      stepOfNamed: 'Step {current} of {total}: {name}',
      /** Under the segments, e.g. "Step 2 of 3 – Licences", as in Slideover. */
      stepOfDash: 'Step {current} of {total} – {name}'
    },
    summaryList: { notSet: 'Not set' },
    table: {
      table: 'Table',
      empty: 'Nothing to show.',
      selectAll: 'Select all rows',
      selectRow: 'Select row {n}',
      select: 'Select',
      loading: 'Loading…',
      reorder: 'Order',
      reorderRow: 'Move row {n}',
      reorderHint: 'Drag to move it, or use the up and down arrow keys.',
      moved: 'Moved to position {n} of {total}.'
    },
    unsavedChangesBar: {
      message: 'Unsaved changes',
      discard: 'Discard',
      save: 'Save'
    }
  }
}

export type UiMessages = typeof en
