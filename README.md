# 🎂 Birthday Surprise Website — Setup Guide

## How to open
Just double click `index.html` — it will open in your browser.
To view it on an iPhone: Send the `Birthday` folder via AirDrop, or upload it to Google Drive / iCloud and open `index.html` in Safari.

## Personalization Checklist

### 1. Customise her name:
Open `index.html` and search for:
```html
<span class="h-great-name">Ayeshu ❤️</span>
```
If you'd like to adjust her name anywhere else (e.g. in `letter.html`), open `letter.html` and adjust `const GREETING = 'My Dear Princess,';`.

### 2. Add her photo:
Place her main photo at:
```
assets/friend-photo.png
```
The website automatically loads it inside the spinning gold gradient frame.

### 3. Add memory photos:
Place 4 memory photos at:
```
assets/photo1.png
assets/photo2.png
assets/photo3.png
assets/photo4.png
```

### 4. Background music:
Place an MP3 file at:
```
assets/birthday-music.mp3
```
Modern mobile browsers (like iOS Safari) block autoplay until the user interacts with the page. We have set up gesture listeners so the music will automatically start playing on their very first tap or touch anywhere on the page!

---

## 📂 Project Structure
- `index.html` — Page 1: Welcome & Photo
- `surprise.html` — Page 2: Tap-to-open Gift Box
- `memories.html` — Page 3: 3D interactive Photo Gallery (click card to view Lightbox)
- `letter.html` — Page 4: Emotional typewriter-style final letter
- `style.css` — Premium styles & animations
- `script.js` — Core functionality & autoplay settings
- `assets/` — Folder for your media
