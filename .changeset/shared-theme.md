---
"@thekestongroup/ui": minor
---

The theme is shared by every Keston app: ThemeSwitcher's choice is also kept in a cookie for the whole Keston domain (`.keston.co`), so picking Dark in one app makes the others dark too. Apps follow a change made elsewhere when their tab is looked at again. Each app still keeps it in localStorage, which is all there is on other hosts (e.g. localhost).
