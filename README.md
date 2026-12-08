# Amirul's portfolio: a guide to the code

Live website: https://azfarnabil81-coder.github.io/amirul-html/

**Contents**

1. [The two versions](#1-the-two-versions)
2. [HTML, CSS, JS, PHP and href in simple words](#2-html-css-js-php-and-href-in-simple-words)
3. [Which file does what](#3-which-file-does-what)
4. [The Spider-Man hover](#4-the-spider-man-hover)
5. [The cursor dot](#5-the-cursor-dot)
6. [The QR code](#6-the-qr-code)
7. [How to change things](#7-how-to-change-things)
8. [Put your changes online](#8-put-your-changes-online)

---

## 1. The two versions

| | PHP version | HTML version (GitHub) |
|---|---|---|
| Folder | `C:\xampp\htdocs\amirul` | `C:\xampp\htdocs\amirul\html-version` |
| How to open | Start Apache in XAMPP, then go to http://localhost/amirul/ | The live website link above |
| Pages end with | `.php` | `.html` |
| Upload from the page, save Thoughts | Yes | No (Thoughts needs a database, see section 6) |

The two folders are separate. **When you change one, change the other too.**

---

## 2. HTML, CSS, JS, PHP and href in simple words

Think of a web page like a person.

**HTML is the skeleton.** It says *what is on the page*: headings, text, pictures, links.

```html
<h1>Hello</h1>
<p>I am Amirul.</p>
```

**CSS is the clothes.** It says *how it looks*: colour, size, position, animation.

```css
h1 { color: red; font-size: 40px; }
```

**JavaScript (JS) is the muscles.** It says *what the page does* when you hover, click or wait.

```js
document.querySelector('h1').onclick = () => alert('You clicked me');
```

**PHP runs on the server**, not in your browser. XAMPP can run it, GitHub Pages cannot.
This project only uses real PHP for saving things (`thoughts-api.php`, `media-api.php`, `owner.php`).
Pages such as `about.php` are mostly plain HTML.

**`href` is not a language.** It is a setting on a link that says *where the link goes*.

```html
<a href="about.php">About</a>                    <!-- another page -->
<a href="https://www.tiktok.com/">TikTok</a>     <!-- another website -->
<a href="tel:+60123456789">Call</a>              <!-- opens the phone dialler -->
<a href="mailto:name@example.com">Email</a>      <!-- opens the email app -->
<a href="#top">Back to top</a>                   <!-- a spot on the same page -->
```

`src` looks similar, but it **loads something into** the page: `<img src="photo.jpg">`.

This is how one page joins the three together:

```html
<head>
  <link rel="stylesheet" href="assets/style.css">   <!-- the CSS -->
</head>
<body>
  <h1>Hello</h1>                                    <!-- the HTML -->
  <script src="assets/main.js"></script>            <!-- the JS -->
</body>
```

---

## 3. Which file does what

| File | What it is |
|---|---|
| `index` | Home page with the Spider-Man photo |
| `about` | Introduction and education |
| `projects` | Achievements |
| `gallery` | Video and photos |
| `hobby` | Hobbies |
| `thoughts` | QR code and anonymous messages |
| `contact` | Phone, TikTok, Instagram, email |
| `assets/style.css` | All the looks (CSS) |
| `assets/main.js` | Menu, footer, clock, cursor dot, music, colour themes. Your name is in `PROFILE` at the top |
| `assets/spidey.js` | The Spider-Man hover |
| `assets/viewer.js` | Zooming a picture |
| `assets/achievements.js` | The list of achievements |

`CODE-EXPLANATION.txt` (PHP folder) has older, longer notes written before the Gallery and Contact pages.

---

## 4. The Spider-Man hover

**The idea:** two photos are stacked on top of each other. The top one (Spider-Man) is
invisible except for a circle around your mouse.

**HTML** (in `index`): a bottom picture and a top layer.

```html
<div class="sp-stage" id="spStage">
  <img class="sp-base">        <!-- normal photo (bottom) -->
  <div class="sp-alt"></div>   <!-- Spider-Man photo (top) -->
</div>
```

**CSS** (in `style.css`): a *mask* cuts the circle. Where the mask is black you see the picture,
where it is transparent you do not.

```css
.sp-alt {
  mask-image: radial-gradient(circle var(--r) at var(--mx) var(--my), #000 58%, transparent 100%);
}
```

`--mx` and `--my` are the centre of the circle. `--r` is its size. Size `0` means hidden.

**JS** (in `spidey.js`): follows the mouse and updates those three values.

```js
tx = e.clientX - r.left;            // where the mouse is inside the photo
ty = e.clientY - r.top;
x += (tx - x) * .22;                // move a bit closer each frame, so it feels smooth
y += (ty - y) * .22;
rad += ((on ? R : 0) - rad) * .2;   // grow when the mouse is on, shrink when it leaves
```

### Change it

| You want | Where | What to change |
|---|---|---|
| Bigger circle | `spidey.js` | `R = Math.max(90, r.width * .25)` (try `.4`) |
| Faster or lazier following | `spidey.js` | `.22` (`1` = instant, `.05` = very lazy) |
| Sharper edge | `style.css` | `58%` in `.sp-alt` (try `90%`) |
| Other photos | `assets/` | Replace `portrait.png` and `portrait-spiderman.png` |

Both photos should be the same size and pose so they line up. If you used the upload buttons
under the photo, that browser keeps showing your upload until you press **Reset**.

### Try a small one yourself

Save this as `test-hover.html` in the `amirul` folder, then open http://localhost/amirul/test-hover.html

```html
<!DOCTYPE html>
<style>
  .box { position: relative; width: 400px; height: 400px; }
  .box img { position: absolute; width: 100%; height: 100%; object-fit: contain; }
  .spider { --r: 0px; --x: 0px; --y: 0px;
    mask-image: radial-gradient(circle var(--r) at var(--x) var(--y), #000 60%, transparent 100%); }
</style>

<div class="box">
  <img src="assets/portrait.png" alt="">
  <img class="spider" src="assets/portrait-spiderman.png" alt="">
</div>

<script>
  const box = document.querySelector('.box');
  const spider = document.querySelector('.spider');
  box.onpointermove = e => {
    const r = box.getBoundingClientRect();
    spider.style.setProperty('--x', (e.clientX - r.left) + 'px');
    spider.style.setProperty('--y', (e.clientY - r.top) + 'px');
    spider.style.setProperty('--r', '110px');
  };
  box.onpointerleave = () => spider.style.setProperty('--r', '0px');
</script>
```

---

## 5. The cursor dot

The dot is just a small round box that chases your mouse. See `function cursor()` in `main.js`.

1. JS creates `<div class="cursor">`.
2. Every time the mouse moves, it remembers the position.
3. A loop moves the dot 20% of the way there each frame. That is why it trails behind.
4. Over a link or button the dot grows. Over the Spider-Man photo it shows the word "thwip".

The CSS is `.cursor` in `style.css`:

- `width`, `height`: the size. `margin` is minus half of it, so the dot is centred.
- `mix-blend-mode: difference`: flips the colour of whatever is under the dot.
- `pointer-events: none`: clicks go through it.

To change it: edit the size in `.cursor` (and `.cursor.big`), change `.2` in `cursor()` for the
speed, or add `data-cursor="hello"` to any element to show your own word. Phones do not show the dot.

### Try a small one yourself

```html
<!DOCTYPE html>
<style>
  .dot { position: fixed; left: 0; top: 0; width: 14px; height: 14px; margin: -7px 0 0 -7px;
         border-radius: 50%; background: red; pointer-events: none; }
</style>

<div class="dot"></div>

<script>
  const dot = document.querySelector('.dot');
  let x = 0, y = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
  (function loop() {
    x += (tx - x) * 0.2;
    y += (ty - y) * 0.2;
    dot.style.transform = `translate(${x}px, ${y}px)`;
    requestAnimationFrame(loop);
  })();
</script>
```

---

## 6. The QR code

A QR code is just a **link drawn as squares**.

**How the Thoughts page does it:**

1. It takes its own address and adds `?add=1`.
2. A free library, `qrcode-generator`, turns that address into squares.
3. The squares are drawn on the page.
4. A phone scans it and opens the page. Because of `?add=1`, the phone only sees the message box.

### Make a QR code for any link

Save this as `qr.html`, change the link, and open it (you need internet).

```html
<!DOCTYPE html>
<div id="qr"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"></script>
<script>
  const q = qrcode(0, 'M');                    // 0 = choose the size automatically
  q.addData('https://www.tiktok.com/@mmierull');
  q.make();
  document.getElementById('qr').innerHTML = q.createSvgTag(6, 24);   // square size, white border
</script>
```

### Which address does the Thoughts QR use?

| You open the Thoughts page at | The QR works for |
|---|---|
| `http://localhost/amirul/thoughts.php` | Phones on the **same Wi-Fi** only |
| The public address from `start-tunnel.bat`, ending `/amirul/thoughts.php` | Any phone, while your PC and the tunnel are on |
| The live GitHub website | Any phone, but messages are only saved after you add a database |

### Add a database for the GitHub version

1. Go to https://console.firebase.google.com and create a free project.
2. Create a **Realtime Database**.
3. In its **Rules** tab, paste this and publish. Anyone can read and add, nobody can edit or delete.

```json
{
  "rules": {
    "thoughts": {
      ".read": true,
      "$id": { ".write": "!data.exists()" }
    }
  }
}
```

4. Copy the database address.
5. In `html-version/assets/main.js`, paste it between the quotes of `thoughtsDb: ''`.
6. Put the change online (section 8). Remove spam from the Firebase website.

---

## 7. How to change things

| You want to change | Edit |
|---|---|
| Name or school | `PROFILE` at the top of `assets/main.js` |
| About text | `about` page |
| Contact details | `contact` page. Change **both** the `href` and the words shown |
| Add a gallery photo | Put the file in `assets/gallery/`, then add a line to `PHOTOS` in the `gallery` page: `['my-photo.jpg', 'My caption', width, height],` |
| The gallery video | Replace `assets/gallery-video.mp4` and its cover `assets/gallery-poster.jpg` |
| Achievements | `assets/achievements.js` |
| Background music | Replace `assets/and-i-miss-you.mp3` |

**Add a new page:**

1. Copy `contact.php` and rename the copy.
2. Change its `<title>`, `data-page="..."` and content.
3. Add a line to `PAGES` in `assets/main.js` (that builds the menu). Use the same `key` as `data-page`.
4. Add a row for it on the home page (`index`).

---

## 8. Put your changes online

First make the same change in `html-version` (links there end in `.html`).
Then run these one at a time:

```powershell
cd C:\xampp\htdocs\amirul\html-version
```

```powershell
git add .
```

```powershell
git commit -m "Say what you changed"
```

```powershell
git push
```

Wait a few minutes, then open the live website and press **Ctrl+F5** to see the new version.
