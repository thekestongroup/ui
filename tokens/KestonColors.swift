// Generated from src/styles/theme.css by scripts/build-tokens.mjs. Do not edit: run `pnpm tokens`.

import SwiftUI
import UIKit

public extension Color {
    /// Keston's colours, the same as Keston UI on the web. Each follows the
    /// system's light / dark appearance, e.g. `Color.keston.ink`.
    static let keston = KestonColors()
}

public struct KestonColors {
    /// --color-white: light #FAFAFA, dark #FAFAFA
    public let white = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.9804, green: 0.9804, blue: 0.9804, alpha: 1)
        : UIColor(red: 0.9804, green: 0.9804, blue: 0.9804, alpha: 1) })
    /// --color-black: light #050505, dark #050505
    public let black = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.0196, green: 0.0196, blue: 0.0196, alpha: 1)
        : UIColor(red: 0.0196, green: 0.0196, blue: 0.0196, alpha: 1) })
    /// --color-ink: light #050505, dark #FAFAFA
    public let ink = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.9804, green: 0.9804, blue: 0.9804, alpha: 1)
        : UIColor(red: 0.0196, green: 0.0196, blue: 0.0196, alpha: 1) })
    /// --color-background: light #F5F5F5, dark #0A0A0A
    public let background = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.0392, green: 0.0392, blue: 0.0392, alpha: 1)
        : UIColor(red: 0.9608, green: 0.9608, blue: 0.9608, alpha: 1) })
    /// --color-surface: light #FFFFFF, dark #171717
    public let surface = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.0902, green: 0.0902, blue: 0.0902, alpha: 1)
        : UIColor(red: 1.0000, green: 1.0000, blue: 1.0000, alpha: 1) })
    /// --color-surface-base: light #FFFFFF, dark #171717
    public let surfaceBase = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.0902, green: 0.0902, blue: 0.0902, alpha: 1)
        : UIColor(red: 1.0000, green: 1.0000, blue: 1.0000, alpha: 1) })
    /// --color-surface-elevated: light #FFFFFF, dark #171717
    public let surfaceElevated = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.0902, green: 0.0902, blue: 0.0902, alpha: 1)
        : UIColor(red: 1.0000, green: 1.0000, blue: 1.0000, alpha: 1) })
    /// --color-surface-raised: light #FFFFFF, dark #262626
    public let surfaceRaised = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.1490, green: 0.1490, blue: 0.1490, alpha: 1)
        : UIColor(red: 1.0000, green: 1.0000, blue: 1.0000, alpha: 1) })
    /// --color-surface-muted: light #E5E5E5, dark #262626
    public let surfaceMuted = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.1490, green: 0.1490, blue: 0.1490, alpha: 1)
        : UIColor(red: 0.8980, green: 0.8980, blue: 0.8980, alpha: 1) })
    /// --color-kblue: light #023750, dark #023750
    public let kblue = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.0078, green: 0.2157, blue: 0.3137, alpha: 1)
        : UIColor(red: 0.0078, green: 0.2157, blue: 0.3137, alpha: 1) })
    /// --color-primary: light #023750, dark #0069A8
    public let primary = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.0000, green: 0.4118, blue: 0.6588, alpha: 1)
        : UIColor(red: 0.0078, green: 0.2157, blue: 0.3137, alpha: 1) })
    /// --color-green: light #007A16, dark #007A16
    public let green = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.0000, green: 0.4784, blue: 0.0863, alpha: 1)
        : UIColor(red: 0.0000, green: 0.4784, blue: 0.0863, alpha: 1) })
    /// --color-yellow: light #F1C70B, dark #F1C70B
    public let yellow = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.9451, green: 0.7804, blue: 0.0431, alpha: 1)
        : UIColor(red: 0.9451, green: 0.7804, blue: 0.0431, alpha: 1) })
    /// --color-red: light #D2042D, dark #D2042D
    public let red = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.8235, green: 0.0157, blue: 0.1765, alpha: 1)
        : UIColor(red: 0.8235, green: 0.0157, blue: 0.1765, alpha: 1) })
    /// --color-blue: light #035483, dark #035483
    public let blue = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.0118, green: 0.3294, blue: 0.5137, alpha: 1)
        : UIColor(red: 0.0118, green: 0.3294, blue: 0.5137, alpha: 1) })
    /// --color-focus: light #007FC9, dark #007FC9
    public let focus = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.0000, green: 0.4980, blue: 0.7882, alpha: 1)
        : UIColor(red: 0.0000, green: 0.4980, blue: 0.7882, alpha: 1) })
    /// --color-primary-fg: light #023750, dark #74D4FF
    public let primaryFg = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.4549, green: 0.8314, blue: 1.0000, alpha: 1)
        : UIColor(red: 0.0078, green: 0.2157, blue: 0.3137, alpha: 1) })
    /// --color-green-fg: light #007A16, dark #05DF72
    public let greenFg = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.0196, green: 0.8745, blue: 0.4471, alpha: 1)
        : UIColor(red: 0.0000, green: 0.4784, blue: 0.0863, alpha: 1) })
    /// --color-red-fg: light #D2042D, dark #FF6467
    public let redFg = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 1.0000, green: 0.3922, blue: 0.4039, alpha: 1)
        : UIColor(red: 0.8235, green: 0.0157, blue: 0.1765, alpha: 1) })
    /// --color-blue-fg: light #035483, dark #8EC5FF
    public let blueFg = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.5569, green: 0.7725, blue: 1.0000, alpha: 1)
        : UIColor(red: 0.0118, green: 0.3294, blue: 0.5137, alpha: 1) })
    /// --color-yellow-fg: light #A65F00, dark #F1C70B
    public let yellowFg = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.9451, green: 0.7804, blue: 0.0431, alpha: 1)
        : UIColor(red: 0.6510, green: 0.3725, blue: 0.0000, alpha: 1) })
    /// --color-accent: light #023750, dark #0069A8
    public let accent = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.0000, green: 0.4118, blue: 0.6588, alpha: 1)
        : UIColor(red: 0.0078, green: 0.2157, blue: 0.3137, alpha: 1) })
    /// --color-accent-contrast: light #FFFFFF, dark #FFFFFF
    public let accentContrast = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 1.0000, green: 1.0000, blue: 1.0000, alpha: 1)
        : UIColor(red: 1.0000, green: 1.0000, blue: 1.0000, alpha: 1) })
    /// --color-accent-fg: light #023750, dark #74D4FF
    public let accentFg = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.4549, green: 0.8314, blue: 1.0000, alpha: 1)
        : UIColor(red: 0.0078, green: 0.2157, blue: 0.3137, alpha: 1) })
    /// --color-hover: light #0505050D, dark #FAFAFA0D
    public let hover = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.9804, green: 0.9804, blue: 0.9804, alpha: 0.0510)
        : UIColor(red: 0.0196, green: 0.0196, blue: 0.0196, alpha: 0.0510) })
    /// --color-pressed: light #0505051A, dark #FAFAFA1A
    public let pressed = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.9804, green: 0.9804, blue: 0.9804, alpha: 0.1020)
        : UIColor(red: 0.0196, green: 0.0196, blue: 0.0196, alpha: 0.1020) })
    /// --color-autofill: light #EAEEF0, dark #242D32
    public let autofill = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.1412, green: 0.1765, blue: 0.1961, alpha: 1)
        : UIColor(red: 0.9176, green: 0.9333, blue: 0.9412, alpha: 1) })
    /// --color-selected: light #0505051A, dark #FAFAFA1A
    public let selected = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.9804, green: 0.9804, blue: 0.9804, alpha: 0.1020)
        : UIColor(red: 0.0196, green: 0.0196, blue: 0.0196, alpha: 0.1020) })
    /// --color-surface-hover: light #F0F0F0, dark #202020
    public let surfaceHover = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.1255, green: 0.1255, blue: 0.1255, alpha: 1)
        : UIColor(red: 0.9412, green: 0.9412, blue: 0.9412, alpha: 1) })
    /// --color-surface-pressed: light #E2E2E2, dark #2A2A2A
    public let surfacePressed = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.1647, green: 0.1647, blue: 0.1647, alpha: 1)
        : UIColor(red: 0.8863, green: 0.8863, blue: 0.8863, alpha: 1) })
    /// --color-control: light #FFFFFF, dark #FAFAFA0F
    public let control = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.9804, green: 0.9804, blue: 0.9804, alpha: 0.0588)
        : UIColor(red: 1.0000, green: 1.0000, blue: 1.0000, alpha: 1) })
    /// --color-control-hover: light #F0F0F0, dark #FAFAFA1A
    public let controlHover = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.9804, green: 0.9804, blue: 0.9804, alpha: 0.1020)
        : UIColor(red: 0.9412, green: 0.9412, blue: 0.9412, alpha: 1) })
    /// --color-control-pressed: light #E2E2E2, dark #FAFAFA24
    public let controlPressed = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.9804, green: 0.9804, blue: 0.9804, alpha: 0.1412)
        : UIColor(red: 0.8863, green: 0.8863, blue: 0.8863, alpha: 1) })
    /// --color-chart-1: light #2A78D6, dark #3987E5
    public let chart1 = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.2235, green: 0.5294, blue: 0.8980, alpha: 1)
        : UIColor(red: 0.1647, green: 0.4706, blue: 0.8392, alpha: 1) })
    /// --color-chart-2: light #EB6834, dark #D95926
    public let chart2 = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.8510, green: 0.3490, blue: 0.1490, alpha: 1)
        : UIColor(red: 0.9216, green: 0.4078, blue: 0.2039, alpha: 1) })
    /// --color-chart-3: light #1BAF7A, dark #199E70
    public let chart3 = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.0980, green: 0.6196, blue: 0.4392, alpha: 1)
        : UIColor(red: 0.1059, green: 0.6863, blue: 0.4784, alpha: 1) })
    /// --color-chart-4: light #EDA100, dark #C98500
    public let chart4 = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.7882, green: 0.5216, blue: 0.0000, alpha: 1)
        : UIColor(red: 0.9294, green: 0.6314, blue: 0.0000, alpha: 1) })
    /// --color-chart-5: light #E87BA4, dark #D55181
    public let chart5 = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.8353, green: 0.3176, blue: 0.5059, alpha: 1)
        : UIColor(red: 0.9098, green: 0.4824, blue: 0.6431, alpha: 1) })
    /// --color-chart-6: light #008300, dark #0CA30C
    public let chart6 = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.0471, green: 0.6392, blue: 0.0471, alpha: 1)
        : UIColor(red: 0.0000, green: 0.5137, blue: 0.0000, alpha: 1) })
    /// --color-chart-7: light #6250D6, dark #9085E9
    public let chart7 = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.5647, green: 0.5216, blue: 0.9137, alpha: 1)
        : UIColor(red: 0.3843, green: 0.3137, blue: 0.8392, alpha: 1) })
    /// --color-chart-8: light #E34948, dark #E66767
    public let chart8 = Color(UIColor { $0.userInterfaceStyle == .dark
        ? UIColor(red: 0.9020, green: 0.4039, blue: 0.4039, alpha: 1)
        : UIColor(red: 0.8902, green: 0.2863, blue: 0.2824, alpha: 1) })
}
