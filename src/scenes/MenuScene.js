import Phaser from 'phaser';
import CardUI from '../ui/CardUI.js';
import { actionFrame } from '../ui/ActionFrame.js';

export default class MenuScene extends Phaser.Scene {
  constructor() { super('MenuScene'); }
  preload() {
    this.load.image('menu-start-frame', new URL('../assets/ui/generated/button-action-gold.png', import.meta.url).href);
    this.load.image('menu-guardian', new URL('../assets/art/towers/H-altar-guardian.png', import.meta.url).href);
    this.load.image('menu-board', new URL('../assets/art/environment/board-tile-natural.png', import.meta.url).href);
  }
  create() {
    this.add.rectangle(320, 480, 640, 960, 0x07111d);
    this.add.image(320, 490, 'menu-board').setDisplaySize(640, 820).setAlpha(0.3);
    this.add.rectangle(320, 480, 640, 960, 0x07111d, 0.52);
    this.add.image(320, 148, 'title-logo').setDisplaySize(520, 188);
    this.add.text(320, 260, '좋은 패가 강한 타워가 됩니다', {
      fontSize: '26px', color: '#f5e3bc', fontStyle: 'bold',
    }).setOrigin(0.5);
    // Illustrative pair: reuse the game's cards and guardian art.
    this.add.image(320, 394, 'menu-guardian').setDisplaySize(170, 170);
    const cards = new CardUI(this);
    [{suit:'H',value:'K'},{suit:'D',value:'K'},{suit:'S',value:'Q'},{suit:'C',value:'9'},{suit:'H',value:'7'}]
      .forEach((card, i) => cards._drawCard(160 + i * 80, 535, card, 1.12));
    this.add.text(320, 606, '패를 읽고  →  타워 소환  →  웨이브 방어', {
      fontSize: '21px', color: '#e5ebf2',
    }).setOrigin(0.5);
    const start = actionFrame(this, 320, 710, 'menu-start-frame', 244, 160)
      .setDepth(12).setName('start-game').setInteractive({useHandCursor:true});
    this.add.text(320, 710, '게임 시작', {
      fontSize: '30px', fontStyle: 'bold', color: '#fff4d2',
    }).setOrigin(0.5).setDepth(13);
    start.on('pointerover', () => start.setTint(0xffe4a6));
    start.on('pointerout', () => start.clearTint());
    start.once('pointerdown', () => this.scene.start('GameScene'));
    this.add.text(320, 829, '교체로 패를 바꾸고, 공용패로 마법을 만드세요', {
      fontSize: '20px', color: '#c7d1dc', align:'center', wordWrap:{width:540},
    }).setOrigin(0.5);
    this.add.text(320, 881, '타워 클릭 · 선택 / 드래그 · 이동', {
      fontSize: '18px', color: '#aabaca',
    }).setOrigin(0.5);
    this.add.text(320, 919, 'PokerStrike', {fontSize:'16px',color:'#8294a7'}).setOrigin(0.5);
  }
}
