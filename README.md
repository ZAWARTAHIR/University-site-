# University of Central Punjab — Faisalabad Campus Website

A modern, fully responsive website for the **University of Central Punjab (UCP), Faisalabad Campus**: departments, campus services, events and news, and contact information, built with plain HTML, CSS and JavaScript and no frameworks or build step.

![Home page on desktop](docs/home-desktop.jpg)

<p align="center">
  <img src="docs/mobile.jpg" alt="Home, programme and library pages on mobile" width="720">
</p>

## Features

- **Modern design** with a navy and crimson palette taken from the UCP crest, rounded cards, soft shadows and clean typography (Plus Jakarta Sans and Inter).
- **Fully responsive** layouts for phones, tablets and desktops. On small screens the navigation turns into a slide-in drawer with collapsible sub-menus.
- **Dropdown navigation** on desktop that works with the mouse and the keyboard.
- **Programme pages** with semester tabs. Each course table turns into stacked cards on mobile.
- **News feeds** for sports, events, expos, exams, holidays and seminars, with category filter chips.
- **Facility pages** for the library, labs, bookshop, canteen and playgrounds, each with a photo gallery where photos are available.
- **Contact page** with an embedded Google Map and a message form that opens the visitor's email app with the message filled in.
- **Polish:** sections fade in as you scroll, a back-to-top button, breadcrumbs and a "skip to content" link. Animations are turned off for visitors who prefer reduced motion.
- **Fast loading:** large photos have compressed copies in `pic/web/`, and images below the fold load lazily.

## Pages

| Section | Pages |
| --- | --- |
| Home | `index.html` |
| Departments | `departments.html`, `computerscience.html`, `math.html`, `english.html`, `phychology.html`, `zoology.html`, `botany.html` (BBA) |
| Events & News | `events.html`, `sports.html`, `eventsnews.html`, `expo.html`, `exam.html`, `holidays.html`, `seminar.html` |
| Services | `survices.html`, `library.html`, `computerlab.html`, `electronicslab.html`, `bookshope.html`, `canteen.html`, `playground.html` |
| About & Contact | `about.html`, `contact.html` |

## Project structure

```
.
├── index.html          # Home page
├── *.html              # All other pages (see table above)
├── style.css           # Design system: tokens, layout, components, responsive rules
├── script.js           # Mobile menu, dropdowns, tabs, scroll reveal, contact form
├── pic/                # Images and logos
│   └── web/            # Compressed copies of the large photos
└── docs/               # Screenshots used in this README
```

## Running locally

There is nothing to install. Do either of the following:

- Open `index.html` in any modern browser, **or**
- Serve the folder so it behaves like a real website:

  ```bash
  # Python 3
  python -m http.server 8000
  # then visit http://localhost:8000
  ```

An internet connection is needed for the Google Fonts and the embedded map. Without one, the site falls back to system fonts.

## Deploying with GitHub Pages

1. Go to **Settings → Pages** in this repository.
2. Under **Build and deployment**, choose **Deploy from a branch**, then pick `main` and `/ (root)`.
3. Save. The site will be published at `https://<username>.github.io/University-site-/`.

## Customising

- **Colours, fonts, spacing:** edit the variables at the top of `style.css` (`--brand`, `--navy`, `--font-head` and the rest).
- **Contact details:** they appear in the footer of every page and on `contact.html`.
- **Adding a news item:** copy an existing `<article class="news-card">` block on the relevant events page and change the image, title, date and text.

## Built with

- HTML5 (semantic markup with accessibility in mind)
- CSS3 (custom properties, Grid, Flexbox, `clamp()` for fluid type, media queries)
- Vanilla JavaScript (no libraries)
- Icons drawn as inline SVGs in the Lucide style

---

Made as a university web project for **UCP Faisalabad**.
