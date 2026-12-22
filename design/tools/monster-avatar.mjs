import sharp from "sharp";
import { statSync } from "node:fs";

const W = 1254;
const bgSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}" viewBox="0 0 ${W} ${W}">
  <defs>
    <radialGradient id="bgGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(628 560) rotate(90) scale(580 540)">
      <stop offset="0" stop-color="#ff4a1c" stop-opacity=".24"/>
      <stop offset=".4" stop-color="#e12a16" stop-opacity=".1"/>
      <stop offset="1" stop-color="#ff4a1c" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="vignette" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(628 560) rotate(90) scale(780 780)">
      <stop offset=".5" stop-color="#07080a" stop-opacity="0"/>
      <stop offset="1" stop-color="#040506" stop-opacity=".9"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${W}" fill="#0a0b0e"/>
  <rect width="${W}" height="${W}" fill="url(#bgGlow)"/>
  <rect width="${W}" height="${W}" fill="url(#vignette)"/>
</svg>`;

const oni = `
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${W}" viewBox="0 0 ${W} ${W}">
  <defs>
    <!-- lacquered crimson faceplate -->
    <linearGradient id="faceRed" x1="430" y1="320" x2="820" y2="790" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#df3e22"/>
      <stop offset=".28" stop-color="#ac1d11"/>
      <stop offset=".58" stop-color="#74100a"/>
      <stop offset=".82" stop-color="#3c0806"/>
      <stop offset="1" stop-color="#140202"/>
    </linearGradient>
    <linearGradient id="facePlate" x1="450" y1="420" x2="700" y2="760" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ff6335"/>
      <stop offset=".35" stop-color="#c42414"/>
      <stop offset=".75" stop-color="#690f09"/>
      <stop offset="1" stop-color="#2b0505"/>
    </linearGradient>
    <linearGradient id="faceDark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3d1110"/>
      <stop offset=".5" stop-color="#1a0606"/>
      <stop offset="1" stop-color="#080203"/>
    </linearGradient>
    <!-- obsidian metal -->
    <linearGradient id="obsidian" x1="430" y1="330" x2="620" y2="560" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#4b5362"/>
      <stop offset=".35" stop-color="#252932"/>
      <stop offset=".75" stop-color="#111318"/>
      <stop offset="1" stop-color="#060709"/>
    </linearGradient>
    <linearGradient id="obsidianDark" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2b303b"/>
      <stop offset=".45" stop-color="#12141a"/>
      <stop offset="1" stop-color="#050608"/>
    </linearGradient>
    <linearGradient id="hornBlack" x1="310" y1="70" x2="470" y2="410" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#9aa6b8"/>
      <stop offset=".16" stop-color="#444c5a"/>
      <stop offset=".42" stop-color="#1c2028"/>
      <stop offset=".72" stop-color="#090b0e"/>
      <stop offset="1" stop-color="#030405"/>
    </linearGradient>
    <linearGradient id="hornRed" x1="480" y1="240" x2="580" y2="335" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ffb07a"/>
      <stop offset=".3" stop-color="#ff5a2c"/>
      <stop offset=".68" stop-color="#c01f12"/>
      <stop offset="1" stop-color="#4b0a07"/>
    </linearGradient>
    <!-- glowing eyes -->
    <linearGradient id="eyeGrad" x1="474" y1="394" x2="562" y2="442" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fffdf6"/>
      <stop offset=".42" stop-color="#ffe6bd"/>
      <stop offset=".78" stop-color="#ff9647"/>
      <stop offset="1" stop-color="#e23a18"/>
    </linearGradient>
    <radialGradient id="eyeHalo" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(522 416) rotate(90) scale(64 44)">
      <stop offset="0" stop-color="#ff6a2a" stop-opacity=".55"/>
      <stop offset=".55" stop-color="#ff4a1c" stop-opacity=".18"/>
      <stop offset="1" stop-color="#ff4a1c" stop-opacity="0"/>
    </radialGradient>
    <!-- mouth + fangs -->
    <radialGradient id="mawDark" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(628 688) rotate(90) scale(140 76)">
      <stop offset="0" stop-color="#ff8442"/>
      <stop offset=".22" stop-color="#c52d15"/>
      <stop offset=".5" stop-color="#5a0c08"/>
      <stop offset=".82" stop-color="#1b0303"/>
      <stop offset="1" stop-color="#060101"/>
    </radialGradient>
    <linearGradient id="fang" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff7e6"/>
      <stop offset=".45" stop-color="#ecd9bd"/>
      <stop offset=".82" stop-color="#c9ad8a"/>
      <stop offset="1" stop-color="#8a6650"/>
    </linearGradient>
    <linearGradient id="fangShade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#2a0b06" stop-opacity=".55"/>
      <stop offset=".35" stop-color="#2a0b06" stop-opacity="0"/>
      <stop offset="1" stop-color="#2a0b06" stop-opacity=".3"/>
    </linearGradient>
    <radialGradient id="gem" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(628 360) rotate(90) scale(30 30)">
      <stop offset="0" stop-color="#fff5df"/>
      <stop offset=".35" stop-color="#ffb36b"/>
      <stop offset=".7" stop-color="#ff4a1c"/>
      <stop offset="1" stop-color="#8c1408"/>
    </radialGradient>

    <!-- left half of the mask (mirrored to the right) -->
    <g id="half">
      <!-- cheek shadow plate -->
      <path d="M 440 396 C 468 418 496 432 512 462 C 500 508 498 560 514 612 C 494 590 462 536 444 474 C 434 440 434 416 440 396 Z" fill="#2a0707" opacity=".55"/>
      <path d="M 444 470 C 468 472 492 486 506 510 C 500 546 500 580 510 612 C 480 586 452 542 440 492 C 438 482 440 474 444 470 Z" fill="#170404" opacity=".6"/>

      <!-- side tusk blades -->
      <g fill="url(#hornBlack)" stroke="#050608" stroke-width="4" stroke-linejoin="round">
        <path d="M 432 486 C 404 474 372 474 346 490 C 372 498 396 514 412 538 Z"/>
        <path d="M 438 596 C 410 598 382 612 362 638 C 390 632 420 632 448 640 Z"/>
      </g>
      <g fill="none" stroke-linecap="round">
        <path d="M 428 488 C 402 479 374 480 352 491" stroke="#ff5a2c" stroke-opacity=".5" stroke-width="2.5"/>
        <path d="M 436 600 C 410 602 386 614 368 632" stroke="#ff5a2c" stroke-opacity=".45" stroke-width="2.2"/>
      </g>

      <!-- main obsidian horn (big curved crescent) -->
      <path d="M 456 404 C 414 346 372 268 350 186 C 340 146 326 108 304 68 C 356 102 408 158 452 224 C 488 282 518 338 544 374 L 496 408 Z" fill="url(#hornBlack)" stroke="#030405" stroke-width="7" stroke-linejoin="round"/>
      <!-- outer reflection + glossy streak + inner ember edge -->
      <path d="M 452 398 C 410 340 368 262 346 182 C 336 142 322 104 300 66" fill="none" stroke="#d3deee" stroke-opacity=".4" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M 426 326 C 404 288 384 246 368 202" fill="none" stroke="#f2f7ff" stroke-opacity=".22" stroke-width="5" stroke-linecap="round"/>
      <path d="M 312 76 C 356 108 404 160 444 222 C 480 278 512 336 538 372" fill="none" stroke="#ff5a2c" stroke-opacity=".62" stroke-width="6" stroke-linecap="round"/>
      <path d="M 494 404 C 512 390 528 380 544 372" fill="none" stroke="#ffb07a" stroke-opacity=".85" stroke-width="3.5" stroke-linecap="round"/>
      <!-- horn growth ridges -->
      <g fill="none" stroke-linecap="round">
        <path d="M 468 386 C 490 368 516 360 538 364" stroke="#040506" stroke-opacity=".85" stroke-width="8"/>
        <path d="M 470 379 C 492 361 518 353 540 357" stroke="#a3adbd" stroke-opacity=".32" stroke-width="2.4"/>
        <path d="M 426 318 C 452 332 482 340 512 344" stroke="#040506" stroke-opacity=".85" stroke-width="7"/>
        <path d="M 428 311 C 454 325 484 333 514 337" stroke="#a3adbd" stroke-opacity=".3" stroke-width="2.2"/>
        <path d="M 394 246 C 420 264 450 280 484 296" stroke="#040506" stroke-opacity=".8" stroke-width="6"/>
        <path d="M 396 239 C 422 257 452 273 486 289" stroke="#a3adbd" stroke-opacity=".26" stroke-width="2"/>
        <path d="M 358 174 C 384 194 414 216 448 238" stroke="#040506" stroke-opacity=".72" stroke-width="5.5"/>
        <path d="M 330 116 C 350 132 374 152 402 176" stroke="#040506" stroke-opacity=".58" stroke-width="4.5"/>
      </g>

      <!-- inner crimson horn -->
      <path d="M 548 340 C 520 318 488 284 462 234 C 502 248 550 270 586 300 L 612 324 L 576 352 Z" fill="url(#hornRed)" stroke="#280605" stroke-width="5" stroke-linejoin="round"/>
      <path d="M 468 240 C 506 258 548 280 582 306 L 606 326" fill="none" stroke="#ffe0bd" stroke-opacity=".7" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M 514 292 C 536 300 560 312 580 324" fill="none" stroke="#ffb07a" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M 492 262 C 512 274 532 286 552 298" fill="none" stroke="#5a0c08" stroke-opacity=".85" stroke-width="5" stroke-linecap="round"/>

      <!-- cheek gill ridges + side shadow -->
      <path d="M 428 520 C 440 574 460 630 494 678 C 466 664 436 620 420 560 Z" fill="#120303" opacity=".6"/>
      <g fill="none" stroke-linecap="round">
        <path d="M 440 548 C 450 590 466 630 488 668" stroke="#180404" stroke-width="10"/>
        <path d="M 440 544 C 450 586 466 626 488 664" stroke="#ff6a3d" stroke-opacity=".45" stroke-width="2.6"/>
        <path d="M 476 566 C 488 606 506 644 528 676" stroke="#180404" stroke-width="8"/>
        <path d="M 476 562 C 488 602 506 640 528 672" stroke="#ff6a3d" stroke-opacity=".35" stroke-width="2.2"/>
      </g>

      <!-- outer brow wing (black blade over the eye) -->
      <path d="M 462 370 C 434 350 402 342 374 350 C 404 360 428 376 444 398 Z" fill="url(#obsidianDark)" stroke="#07080a" stroke-width="4" stroke-linejoin="round"/>
      <path d="M 454 364 C 430 350 406 345 386 350" fill="none" stroke="#ff5a2c" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/>

      <!-- dark eye socket -->
      <path d="M 448 386 C 484 362 544 370 594 418 C 594 456 568 490 530 494 C 486 494 456 454 446 414 Z" fill="#120303" stroke="#3a0908" stroke-width="3"/>
      <!-- glow halo + glowing eye -->
      <ellipse cx="522" cy="420" rx="64" ry="44" fill="url(#eyeHalo)"/>
      <path d="M 468 402 C 500 386 542 398 572 436 C 544 452 502 444 476 424 C 470 416 468 408 468 402 Z" fill="url(#eyeGrad)" stroke="#ff4a1c" stroke-width="2.5"/>
      <path d="M 480 404 C 506 394 536 402 558 426" fill="none" stroke="#fffdf5" stroke-opacity=".85" stroke-width="3" stroke-linecap="round"/>

      <!-- brow ridge: obsidian arch with crimson lip -->
      <path d="M 432 378 C 468 346 540 338 600 384 C 610 394 616 410 612 430 C 588 408 548 392 504 394 C 474 396 450 406 438 426 C 432 408 430 392 432 378 Z" fill="url(#obsidian)" stroke="#07080a" stroke-width="5" stroke-linejoin="round"/>
      <path d="M 448 374 C 484 350 542 350 590 388" fill="none" stroke="#ff7040" stroke-opacity=".6" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M 470 366 C 504 356 544 362 574 382" fill="none" stroke="#c9d3e2" stroke-opacity=".28" stroke-width="2" stroke-linecap="round"/>

      <!-- cheek swirl carving (black lacquer ridges + ember lips) -->
      <g fill="none" stroke-linecap="round">
        <path d="M 448 466 C 482 448 524 460 542 490 C 554 510 542 532 524 528 C 510 524 506 508 516 498 C 524 492 536 496 536 506" stroke="#100202" stroke-width="14"/>
        <path d="M 448 460 C 482 442 524 454 542 484 C 551 500 547 518 534 524" stroke="#ff7a45" stroke-opacity=".65" stroke-width="3.2"/>
        <path d="M 458 474 C 488 462 520 472 534 496" stroke="#ffc09f" stroke-opacity=".35" stroke-width="2"/>
        <path d="M 462 582 C 488 562 524 574 538 602 C 548 622 536 642 518 638 C 504 634 500 618 510 610" stroke="#100202" stroke-width="12"/>
        <path d="M 462 576 C 488 556 524 568 538 596" stroke="#ff6a3d" stroke-opacity=".55" stroke-width="2.8"/>
        <path d="M 438 506 C 452 500 466 504 476 516 C 484 528 478 544 466 546" stroke="#100202" stroke-width="9"/>
      </g>
    </g>
  </defs>

  <!-- artist signature shape? none -->
  <g>
    <!-- crimson faceplate base -->
    <path d="M 628 302 C 582 302 538 312 500 328 C 470 340 448 362 434 394 C 416 430 406 472 408 516 C 410 560 420 604 438 646 C 456 688 482 722 514 750 C 546 776 588 792 628 796 C 668 792 710 776 742 750 C 774 722 800 688 818 646 C 836 604 846 560 848 516 C 850 472 840 430 822 394 C 808 362 786 340 756 328 C 718 312 674 302 628 302 Z" fill="url(#faceRed)" stroke="#180405" stroke-width="7"/>

    <!-- faceplate dark underside -->
    <path d="M 448 690 C 486 726 558 764 628 786 C 698 764 770 726 808 690 C 790 736 742 776 690 790 C 656 800 600 800 566 790 C 514 776 466 736 448 690 Z" fill="#150404" opacity=".7"/>

    <!-- mirrored halves -->
    <use href="#half"/>
    <use href="#half" transform="translate(1256 0) scale(-1 1)"/>

    <!-- nose -->
    <path d="M 628 368 C 606 380 596 414 600 448 C 606 480 590 500 564 512 C 544 522 538 544 554 558 C 574 574 602 572 628 572 C 654 572 682 574 702 558 C 718 544 712 522 692 512 C 666 500 650 480 656 448 C 660 414 650 380 628 368 Z" fill="url(#facePlate)" stroke="#260505" stroke-width="5"/>
    <path d="M 618 388 C 610 420 612 456 620 482" fill="none" stroke="#ffd1ad" stroke-opacity=".65" stroke-width="4" stroke-linecap="round"/>
    <path d="M 640 390 C 646 420 644 454 638 478" fill="none" stroke="#5d0c08" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="628" cy="520" rx="12" ry="9" fill="#ffb88f" fill-opacity=".5"/>
    <!-- nose wings + nostrils -->
    <g>
      <path d="M 600 500 C 572 500 540 514 530 540 C 532 562 558 576 588 570 C 606 566 616 550 612 534 Z" fill="url(#facePlate)" stroke="#260505" stroke-width="4" transform="translate(-16 6)"/>
      <path d="M 656 500 C 684 500 716 514 726 540 C 724 562 698 576 668 570 C 650 566 640 550 644 534 Z" fill="url(#facePlate)" stroke="#260505" stroke-width="4" transform="translate(16 6)"/>
      <ellipse cx="576" cy="550" rx="21" ry="13" fill="#170303" transform="rotate(-16 576 550)"/>
      <ellipse cx="680" cy="550" rx="21" ry="13" fill="#170303" transform="rotate(16 680 550)"/>
      <path d="M 556 524 C 574 508 598 506 616 516" fill="none" stroke="#ff8a58" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
      <path d="M 700 524 C 682 508 658 506 640 516" fill="none" stroke="#ff8a58" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
    </g>

    <!-- crown / forehead crest + third eye -->
    <path d="M 628 282 C 606 298 584 314 570 340 C 588 352 608 374 628 400 C 648 374 668 352 686 340 C 672 314 650 298 628 282 Z" fill="url(#facePlate)" stroke="#2b0605" stroke-width="5"/>
    <path d="M 628 292 C 612 304 598 318 586 336" fill="none" stroke="#ffd1ad" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
    <path d="M 566 336 C 548 334 534 342 526 356 C 540 352 554 356 564 366" fill="none" stroke="#2a0605" stroke-width="7" stroke-linecap="round"/>
    <path d="M 690 336 C 708 334 722 342 730 356 C 716 352 702 356 692 366" fill="none" stroke="#2a0605" stroke-width="7" stroke-linecap="round"/>
    <!-- third eye gem -->
    <path d="M 628 332 L 642 360 L 628 390 L 614 360 Z" fill="url(#gem)" stroke="#ff5a2c" stroke-width="2.5"/>
    <path d="M 628 340 L 635 360 L 628 380 L 621 360 Z" fill="#fff8e7" fill-opacity=".85"/>

    <!-- snarling mouth -->
    <g>
      <!-- dark outer lip plate -->
      <path d="M 454 610 C 498 578 556 582 628 598 C 700 582 758 578 802 610 C 796 628 782 644 764 654 L 754 636 C 718 616 674 622 628 634 C 582 622 538 616 502 636 L 492 654 C 474 644 460 628 454 610 Z" fill="url(#obsidian)" stroke="#060708" stroke-width="5" stroke-linejoin="round"/>
      <path d="M 468 606 C 508 586 560 590 628 606 C 696 590 748 586 788 606" fill="none" stroke="#ff6a3d" stroke-opacity=".65" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M 476 614 C 512 598 562 602 628 618 C 694 602 744 598 780 614" fill="none" stroke="#15171c" stroke-opacity=".8" stroke-width="5" stroke-linecap="round"/>

      <!-- dark angular mouth cavity with ember throat -->
      <path d="M 478 622 C 522 604 578 616 628 632 C 678 616 734 604 778 622 C 772 666 754 706 728 734 C 698 760 662 772 628 770 C 594 772 558 760 528 734 C 502 706 484 666 478 622 Z" fill="url(#mawDark)" stroke="#030202" stroke-width="13" stroke-linejoin="round"/>
      <path d="M 492 630 C 530 614 580 626 628 642 C 676 626 726 614 764 630" fill="none" stroke="#ffa267" stroke-opacity=".3" stroke-width="2.8" stroke-linecap="round"/>

      <!-- lower teeth: big corner tusks + small row beneath the canines -->
      <g fill="url(#fang)" stroke="#190504" stroke-width="3.2" stroke-linejoin="round">
        <!-- corner tusks pointing up/out -->
        <path d="M 474 722 C 480 698 488 674 498 650 C 510 674 522 702 534 726 C 518 740 492 740 474 722 Z"/>
        <path d="M 782 722 C 776 698 768 674 758 650 C 746 674 734 702 722 726 C 738 740 764 740 782 722 Z"/>
        <!-- small lower row: 3 per side + one centre -->
        <path d="M 560 748 C 563 730 567 716 573 702 C 581 716 587 732 591 752 C 581 760 568 758 560 748 Z"/>
        <path d="M 594 752 C 597 734 601 720 607 708 C 615 722 621 738 625 754 C 615 762 602 762 594 752 Z"/>
        <path d="M 620 756 C 621 738 625 724 628 714 C 631 724 635 738 636 756 C 632 764 624 764 620 756 Z"/>
        <path d="M 696 748 C 693 730 689 716 683 702 C 675 716 669 732 665 752 C 675 760 688 758 696 748 Z"/>
        <path d="M 662 752 C 659 734 655 720 649 708 C 641 722 635 738 631 754 C 641 762 654 762 662 752 Z"/>
      </g>

      <!-- upper fangs: long curved corner canines + slim inner fangs -->
      <g fill="url(#fang)" stroke="#190504" stroke-width="3.2" stroke-linejoin="round">
        <path d="M 516 630 C 540 630 562 638 580 652 C 574 678 562 704 544 726 C 537 736 528 734 524 724 C 516 696 512 662 516 630 Z"/>
        <path d="M 588 646 C 598 648 608 652 618 656 C 615 676 607 696 596 716 C 590 724 583 720 581 708 C 579 686 582 664 588 646 Z"/>
        <path d="M 668 646 C 658 648 648 652 638 656 C 641 676 649 696 660 716 C 666 724 673 720 675 708 C 677 686 674 664 668 646 Z"/>
        <path d="M 740 630 C 716 630 694 638 676 652 C 682 678 694 704 712 726 C 719 736 728 734 732 724 C 740 696 744 662 740 630 Z"/>
      </g>
      <!-- fang root shadows + glints -->
      <g fill="none" stroke-linecap="round">
        <path d="M 522 640 C 542 638 562 646 576 656" stroke="#3a0b07" stroke-opacity=".75" stroke-width="6"/>
        <path d="M 734 640 C 714 638 694 646 680 656" stroke="#3a0b07" stroke-opacity=".75" stroke-width="6"/>
        <path d="M 536 648 C 532 674 536 700 546 720" stroke="#fffdf5" stroke-opacity=".6" stroke-width="2.4"/>
        <path d="M 720 648 C 724 674 720 700 710 720" stroke="#fffdf5" stroke-opacity=".6" stroke-width="2.4"/>
        <path d="M 590 656 C 588 676 590 694 596 708" stroke="#fffdf5" stroke-opacity=".5" stroke-width="1.8"/>
        <path d="M 666 656 C 668 676 666 694 660 708" stroke="#fffdf5" stroke-opacity=".5" stroke-width="1.8"/>
      </g>
      <!-- ember glints in the mouth corners + throat -->
      <ellipse cx="628" cy="680" rx="20" ry="30" fill="#ff7a38" fill-opacity=".22"/>
      <circle cx="492" cy="636" r="6" fill="#ff6a2e" fill-opacity=".55"/>
      <circle cx="764" cy="636" r="6" fill="#ff6a2e" fill-opacity=".55"/>

      <!-- lower lip + layered chin plate -->
      <path d="M 492 690 C 510 716 540 742 578 758 L 628 774 L 678 758 C 716 742 746 716 764 690 C 754 736 706 780 628 800 C 550 780 502 736 492 690 Z" fill="url(#facePlate)" stroke="#1a0404" stroke-width="5" stroke-linejoin="round"/>
      <path d="M 522 722 C 552 750 590 764 628 772 C 666 764 704 750 734 722" fill="none" stroke="#ff9a62" stroke-opacity=".65" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M 556 766 C 590 782 666 782 700 766" fill="none" stroke="#4a0a07" stroke-opacity=".9" stroke-width="6" stroke-linecap="round"/>
      <path d="M 580 782 C 606 790 650 790 676 782" fill="none" stroke="#ff9a62" stroke-opacity=".3" stroke-width="2.4" stroke-linecap="round"/>
    </g>

    <!-- cheek / jaw bevel highlights -->
    <g fill="none" stroke-linecap="round">
      <path d="M 438 516 C 438 566 450 614 468 654" stroke="#ff6a3d" stroke-opacity=".4" stroke-width="3"/>
      <path d="M 818 516 C 818 566 806 614 788 654" stroke="#ff6a3d" stroke-opacity=".22" stroke-width="3"/>
      <path d="M 496 344 C 472 356 454 376 444 400" stroke="#ffc09f" stroke-opacity=".5" stroke-width="3"/>
      <path d="M 760 344 C 784 356 802 376 812 400" stroke="#ffc09f" stroke-opacity=".3" stroke-width="3"/>
    </g>
  </g>
</svg>`;

const buf = await sharp({ create: { width: W, height: W, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([
    { input: Buffer.from(bgSvg) },
    { input: "design/out/portrait-masked-clean2.png" },
    { input: Buffer.from(oni) },
  ])
  .png()
  .toBuffer();

// 4:5 avatar crop around the head & shoulders (matches the 404 figure frame).
const avatar = await sharp(buf)
  .extract({ left: 260, top: 40, width: 820, height: 1025 })
  .resize(880, 1100)
  .png()
  .toFile("design/out/oni-avatar.png");
await sharp("design/out/oni-avatar.png")
  .webp({ quality: 88, effort: 6 })
  .toFile("public/character/oni-avatar.webp");
const kb = Math.round(statSync("public/character/oni-avatar.webp").size / 1024);
console.log(`wrote public/character/oni-avatar.webp ${avatar.width}x${avatar.height} ${kb} KB`);
