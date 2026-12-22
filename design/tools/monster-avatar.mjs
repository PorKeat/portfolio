import sharp from "sharp";
import { statSync } from "node:fs";

// Builds the 404 monster-mask avatar from the masked portrait + a hand-drawn SVG
// overlay (obsidian horns, ember fissures, fanged maw, glowing cracks).
const W = 1254;
const bg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}" viewBox="0 0 ${W} ${W}">
  <defs>
    <radialGradient id="bgGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(628 540) rotate(90) scale(560 520)">
      <stop offset="0" stop-color="#ff4a1c" stop-opacity=".2"/>
      <stop offset=".45" stop-color="#ff4a1c" stop-opacity=".075"/>
      <stop offset="1" stop-color="#ff4a1c" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="vignette" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(628 560) rotate(90) scale(760 760)">
      <stop offset=".55" stop-color="#07080a" stop-opacity="0"/>
      <stop offset="1" stop-color="#050608" stop-opacity=".85"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${W}" fill="#0b0c0f"/>
  <rect width="${W}" height="${W}" fill="url(#bgGlow)"/>
  <rect width="${W}" height="${W}" fill="url(#vignette)"/>
</svg>`;

const overlay = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}" viewBox="0 0 ${W} ${W}">
  <defs>
    <linearGradient id="horn" x1="450" y1="490" x2="400" y2="300" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#343b47"/>
      <stop offset=".45" stop-color="#181b21"/>
      <stop offset="1" stop-color="#07080a"/>
    </linearGradient>
    <linearGradient id="hornHi" x1="470" y1="470" x2="400" y2="310" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#8f99a8" stop-opacity=".5"/>
      <stop offset="1" stop-color="#8f99a8" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="spike" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2f343f"/>
      <stop offset="1" stop-color="#090a0d"/>
    </linearGradient>
    <linearGradient id="fang" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff8ea"/>
      <stop offset=".5" stop-color="#e9d9c2"/>
      <stop offset="1" stop-color="#a48e78"/>
    </linearGradient>
    <radialGradient id="mawGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(628 680) rotate(90) scale(125 105)">
      <stop offset="0" stop-color="#ffc08c"/>
      <stop offset=".28" stop-color="#ff6a2e"/>
      <stop offset=".55" stop-color="#a72810"/>
      <stop offset=".82" stop-color="#3a0c06"/>
      <stop offset="1" stop-color="#07080a"/>
    </radialGradient>
    <clipPath id="maskClip">
      <path d="M 456,514 L 514,493 L 572,475 L 608,463 L 650,463 L 688,475 L 744,493 L 802,514 L 812,532 L 816,560 L 810,592 L 794,623 L 769,655 L 736,689 L 696,721 L 661,745 L 629,755 L 598,745 L 562,721 L 522,689 L 489,655 L 464,623 L 448,592 L 442,560 L 446,532 Z"/>
    </clipPath>
  </defs>

  <!-- curved oni horns emerging from the mask's upper brows -->
  <g stroke="#060709" stroke-width="5" stroke-linejoin="round">
    <path d="M 488 514 C 447 456 404 388 384 292 C 430 334 471 361 511 379 C 551 397 576 442 590 488 Z" fill="url(#horn)"/>
    <path d="M 769 514 C 810 456 853 388 873 292 C 827 334 786 361 746 379 C 706 397 681 442 667 488 Z" fill="url(#horn)"/>
  </g>
  <!-- horn facets / highlights -->
  <path d="M 490 508 C 449 452 408 386 388 300 C 412 332 442 360 474 381 C 504 401 526 446 538 494 Z" fill="url(#hornHi)"/>
  <path d="M 767 508 C 808 452 849 386 869 300 C 845 332 815 360 783 381 C 753 401 731 446 719 494 Z" fill="url(#hornHi)"/>
  <!-- lit outer edges -->
  <g fill="none" stroke-linecap="round">
    <path d="M 486 508 C 447 452 404 388 384 294" stroke="#8b95a4" stroke-opacity=".55" stroke-width="3"/>
    <path d="M 771 508 C 810 452 853 388 873 294" stroke="#8b95a4" stroke-opacity=".55" stroke-width="3"/>
  </g>
  <!-- growth ridges -->
  <g fill="none" stroke-linecap="round">
    <path d="M 477 458 C 464 432 448 404 430 370" stroke="#050608" stroke-opacity=".8" stroke-width="5"/>
    <path d="M 459 420 C 447 396 434 372 420 344" stroke="#050608" stroke-opacity=".65" stroke-width="4"/>
    <path d="M 436 374 C 428 358 420 342 412 324" stroke="#050608" stroke-opacity=".5" stroke-width="3"/>
    <path d="M 477 458 C 464 432 448 404 430 370" stroke="#8b95a4" stroke-opacity=".25" stroke-width="1.4" transform="translate(0 -7)"/>
    <path d="M 779 458 C 792 432 808 404 826 370" stroke="#050608" stroke-opacity=".8" stroke-width="5"/>
    <path d="M 797 420 C 809 396 822 372 836 344" stroke="#050608" stroke-opacity=".65" stroke-width="4"/>
    <path d="M 820 374 C 828 358 836 342 844 324" stroke="#050608" stroke-opacity=".5" stroke-width="3"/>
    <path d="M 779 458 C 792 432 808 404 826 370" stroke="#8b95a4" stroke-opacity=".25" stroke-width="1.4" transform="translate(0 -7)"/>
  </g>
  <!-- ember seams at the horn roots -->
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M 504 494 C 532 470 562 462 592 478" stroke="#ff4a1c" stroke-opacity=".22" stroke-width="12"/>
    <path d="M 510 491 C 534 472 560 466 586 480" stroke="#ff6a30" stroke-opacity=".85" stroke-width="3.6"/>
    <path d="M 753 494 C 725 470 695 462 665 478" stroke="#ff4a1c" stroke-opacity=".22" stroke-width="12"/>
    <path d="M 747 491 C 723 472 697 466 671 480" stroke="#ff6a30" stroke-opacity=".85" stroke-width="3.6"/>
  </g>
  <!-- glowing fissures running up the horns -->
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M 522 474 L 536 438 L 522 408 L 538 376 L 528 344" stroke="#ff4a1c" stroke-opacity=".2" stroke-width="12"/>
    <path d="M 522 474 L 536 438 L 522 408 L 538 376 L 528 344" stroke="#ff6a30" stroke-opacity=".9" stroke-width="3.4"/>
    <path d="M 536 438 L 504 420 L 486 394" stroke="#ff6a30" stroke-opacity=".75" stroke-width="2.6"/>
    <path d="M 735 474 L 721 438 L 735 408 L 719 376 L 729 344" stroke="#ff4a1c" stroke-opacity=".2" stroke-width="12"/>
    <path d="M 735 474 L 721 438 L 735 408 L 719 376 L 729 344" stroke="#ff6a30" stroke-opacity=".9" stroke-width="3.4"/>
    <path d="M 721 438 L 753 420 L 771 394" stroke="#ff6a30" stroke-opacity=".75" stroke-width="2.6"/>
  </g>

  <!-- mask surface details clipped to the mask silhouette -->
  <g clip-path="url(#maskClip)">
    <!-- fanged maw -->
    <path d="M 494 626 L 556 606 L 628 620 L 700 606 L 762 626 L 750 694 L 700 770 L 628 796 L 556 770 L 506 694 Z" fill="url(#mawGlow)"/>
    <path d="M 494 626 L 556 606 L 628 620 L 700 606 L 762 626 L 750 694 L 700 770 L 628 796 L 556 770 L 506 694 Z" fill="none" stroke="#050608" stroke-width="14" stroke-linejoin="round"/>
    <path d="M 502 632 L 558 614 L 628 628 L 698 614 L 754 632 L 742 692 L 696 762 L 628 786 L 560 762 L 514 692 Z" fill="none" stroke="#ff7838" stroke-opacity=".5" stroke-width="3" stroke-linejoin="round"/>
    <!-- upper fangs -->
    <g fill="url(#fang)" stroke="#2a1209" stroke-width="2.2" stroke-linejoin="round">
      <path d="M 520 626 L 566 615 L 548 690 Z"/>
      <path d="M 578 613 L 618 622 L 599 674 Z"/>
      <path d="M 638 622 L 678 613 L 657 674 Z"/>
      <path d="M 690 615 L 736 626 L 708 690 Z"/>
    </g>
    <!-- lower fangs -->
    <g fill="url(#fang)" stroke="#2a1209" stroke-width="2.2" stroke-linejoin="round">
      <path d="M 560 764 L 600 754 L 580 698 Z"/>
      <path d="M 610 776 L 646 776 L 628 712 Z"/>
      <path d="M 656 754 L 696 764 L 676 698 Z"/>
    </g>
    <!-- gum glow lines -->
    <path d="M 512 632 L 558 618 L 628 632 L 698 618 L 744 632" fill="none" stroke="#ffb27d" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M 530 706 L 560 758 L 628 780 L 696 758 L 726 706" fill="none" stroke="#ffb27d" stroke-opacity=".4" stroke-width="2.4" stroke-linecap="round"/>

    <!-- cracks across the mask plates -->
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g stroke="#ff4a1c" stroke-opacity=".22" stroke-width="12">
        <path d="M 629 472 L 616 500 L 640 526 L 618 552 L 636 584 L 624 606"/>
        <path d="M 616 500 L 570 486 L 546 502"/>
        <path d="M 640 526 L 684 510 L 712 524"/>
        <path d="M 618 552 L 566 540 L 540 556"/>
        <path d="M 636 584 L 692 578 L 722 596"/>
      </g>
      <g stroke="#ff6a30" stroke-opacity=".92" stroke-width="3.4">
        <path d="M 629 472 L 616 500 L 640 526 L 618 552 L 636 584 L 624 606"/>
        <path d="M 616 500 L 570 486 L 546 502"/>
        <path d="M 640 526 L 684 510 L 712 524"/>
        <path d="M 618 552 L 566 540 L 540 556"/>
        <path d="M 636 584 L 692 578 L 722 596"/>
      </g>
      <g stroke="#ffe0c4" stroke-opacity=".75" stroke-width="1.3">
        <path d="M 629 472 L 616 500 L 640 526 L 618 552 L 636 584 L 624 606"/>
        <path d="M 616 500 L 570 486 L 546 502"/>
        <path d="M 640 526 L 684 510 L 712 524"/>
      </g>
    </g>
  </g>

  <!-- forehead gem glow over cracks -->
  <circle cx="629" cy="472" r="13" fill="#ff4a1c" fill-opacity=".28"/>
  <circle cx="629" cy="472" r="4.6" fill="#ffb07a"/>
</svg>`;

const buf = await sharp({ create: { width: W, height: W, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([
    { input: Buffer.from(bg) },
    { input: "design/out/portrait-masked-clean2.png" },
    { input: Buffer.from(overlay) },
  ])
  .png()
  .toBuffer();

// 4:5 avatar crop around the head & shoulders (matches the 404 figure frame).
const avatar = await sharp(buf)
  .extract({ left: 260, top: 40, width: 820, height: 1025 })
  .resize(880, 1100)
  .png()
  .toFile("design/out/monster-avatar.png");
await sharp("design/out/monster-avatar.png")
  .webp({ quality: 88, effort: 6 })
  .toFile("public/character/monster-avatar.webp");
const kb = Math.round(statSync("public/character/monster-avatar.webp").size / 1024);
console.log(`wrote public/character/monster-avatar.webp ${avatar.width}x${avatar.height} ${kb} KB`);
