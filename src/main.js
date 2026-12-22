import Phaser from 'phaser';

const ASSET_BASE = import.meta.env.BASE_URL;
const RUN_FRAME_WIDTH = 164;
const RUN_FRAME_HEIGHT = 184;
const RUN_FRAME_COUNT = 8;
const RUN_START = 1;
const CAT_ACTION_FRAME_WIDTH = 192;
const CAT_ACTION_FRAME_HEIGHT = 220;
const CAT_SCARED_END = 5;
const CAT_STAND_START = 6;
const CAT_STAND_END = 11;
const CAT_SIT_START = 12;
const CAT_SIT_END = 17;
const CAT_ACTION_SCALE = 0.45;
const RUN_SCALE = 0.55;
const CAT_IMAGE_SCALE = 0.675;
const SIT_DELAY = 5000;
const SLEEP_DELAY = 10000;
const YAWN_DURATION = 1500;
const DOG_FRAME_WIDTH = 144;
const DOG_FRAME_HEIGHT = 216;
const ACTION_FRAME_WIDTH = 192;
const ACTION_FRAME_HEIGHT = 190;
const ACTION_BARK_END = 5;
const ACTION_HAPPY_START = 6;
const ACTION_HAPPY_END = 11;
const ACTION_BREATHE_START = 16;
const ACTION_BREATHE_END = 19;
const CINEMATIC_DISTANCE = 300;
const BOUGOU_DURATION = 3000;
const CHICOU_DIALOGUE = "Chicou : Ha mais c'est toi Lao le Gredin !!";
const LAO_DIALOGUE = "Lao : Oui je me suis échappé aussi ^^";

class Game extends Phaser.Scene
{
    constructor ()
    {
        super('Game');

        this.running = false;
        this.idleTimer = null;
        this.cinematicTimer = null;
        this.cinematicActive = false;
        this.distanceTravelled = 0;
        this.bougouPlayed = false;
        this.bougouActive = false;
        this.bougouTimer = null;
        this.dialogueState = 'none';
        this.dialogueCharIndex = 0;
        this.dialogueFullText = '';
        this.typewriterTimer = null;
    }

    preload ()
    {
        this.load.image('scroll-bg', ASSET_BASE + 'assets/zoom-bg-infinite.jpg');
        this.load.image('chicou-yawn', ASSET_BASE + 'assets/chicou-yawn.png');
        this.load.image('chicou-sleep', ASSET_BASE + 'assets/chicou-sleep.png');
        this.load.spritesheet('chicou-actions-sheet', ASSET_BASE + 'assets/chicou-actions.png', {
            frameWidth: CAT_ACTION_FRAME_WIDTH,
            frameHeight: CAT_ACTION_FRAME_HEIGHT
        });
        this.load.spritesheet('chicou-run-sheet', ASSET_BASE + 'assets/chicou-bougou.png', {
            frameWidth: RUN_FRAME_WIDTH,
            frameHeight: RUN_FRAME_HEIGHT
        });
        this.load.image('chicou-bougou-bubble', ASSET_BASE + 'assets/chicou-bougou-bubble.png');
        this.load.image('dialog-lao', ASSET_BASE + 'assets/Dialog_lao.png');
        this.load.image('dialog-chicou', ASSET_BASE + 'assets/Dialog_chicou.png');
        this.load.spritesheet('lao-actions-sheet', ASSET_BASE + 'assets/lao-actions.png', {
            frameWidth: ACTION_FRAME_WIDTH,
            frameHeight: ACTION_FRAME_HEIGHT
        });
        this.load.spritesheet('lao-run-sheet', ASSET_BASE + 'assets/lao-run.png', {
            frameWidth: DOG_FRAME_WIDTH,
            frameHeight: DOG_FRAME_HEIGHT
        });
    }

    create ()
    {
        const { width, height } = this.scale;
        const bgImage = this.textures.get('scroll-bg').getSourceImage();
        const bgScale = Math.max(width / bgImage.width, height / bgImage.height);

        this.scrollBackground = this.add.tileSprite(0, 0, width, height, 'scroll-bg').setOrigin(0);
        this.scrollBackground.setTileScale(bgScale, bgScale);

        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = this.input.keyboard.addKeys('A,D');

        if (!this.anims.exists('chicou-run'))
        {
            this.anims.create({
                key: 'chicou-run',
                frames: this.anims.generateFrameNumbers('chicou-run-sheet', { start: RUN_START, end: RUN_FRAME_COUNT - 1 }),
                frameRate: 12,
                repeat: -1
            });
        }

        if (!this.anims.exists('chicou-scared'))
        {
            this.anims.create({
                key: 'chicou-scared',
                frames: this.anims.generateFrameNumbers('chicou-actions-sheet', { start: 0, end: CAT_SCARED_END }),
                frameRate: 6,
                repeat: 0
            });
        }

        if (!this.anims.exists('chicou-breathe-stand'))
        {
            this.anims.create({
                key: 'chicou-breathe-stand',
                frames: this.anims.generateFrameNumbers('chicou-actions-sheet', { start: CAT_STAND_START, end: CAT_STAND_END }),
                frameRate: 3,
                repeat: -1
            });
        }

        if (!this.anims.exists('chicou-breathe-sit'))
        {
            this.anims.create({
                key: 'chicou-breathe-sit',
                frames: this.anims.generateFrameNumbers('chicou-actions-sheet', { start: CAT_SIT_START, end: CAT_SIT_END }),
                frameRate: 3,
                repeat: -1
            });
        }

        if (!this.anims.exists('lao-run'))
        {
            this.anims.create({
                key: 'lao-run',
                frames: this.anims.generateFrameNumbers('lao-run-sheet', { start: 0, end: 6 }),
                frameRate: 12,
                repeat: -1
            });
        }

        if (!this.anims.exists('lao-brake'))
        {
            this.anims.create({
                key: 'lao-brake',
                frames: this.anims.generateFrameNumbers('lao-run-sheet', { start: 6, end: 7 }),
                frameRate: 6,
                repeat: 0
            });
        }

        if (!this.anims.exists('lao-bark-action'))
        {
            this.anims.create({
                key: 'lao-bark-action',
                frames: this.anims.generateFrameNumbers('lao-actions-sheet', { start: 0, end: ACTION_BARK_END }),
                frameRate: 6,
                repeat: 0
            });
        }

        if (!this.anims.exists('lao-happy'))
        {
            this.anims.create({
                key: 'lao-happy',
                frames: this.anims.generateFrameNumbers('lao-actions-sheet', { start: ACTION_HAPPY_START, end: ACTION_HAPPY_END }),
                frameRate: 8,
                repeat: -1
            });
        }

        if (!this.anims.exists('lao-breathe-sit'))
        {
            this.anims.create({
                key: 'lao-breathe-sit',
                frames: this.anims.generateFrameNumbers('lao-actions-sheet', { start: ACTION_BREATHE_START, end: ACTION_BREATHE_END }),
                frameRate: 3,
                repeat: -1
            });
        }

        const catX = width * 0.2;
        const catY = height * 0.82;

        this.idleCat = this.add.sprite(catX, catY, 'chicou-actions-sheet', CAT_SIT_START).setScale(CAT_ACTION_SCALE);
        this.idleCat.play('chicou-breathe-sit', true);
        this.runner = this.add.sprite(catX, catY, 'chicou-run-sheet', RUN_START).setScale(RUN_SCALE);
        this.runner.setVisible(false);
        this.bougouBubble = this.add.image(catX, catY, 'chicou-bougou-bubble').setScale(RUN_SCALE);
        this.bougouBubble.setVisible(false);
        this.yawnCat = this.add.image(catX, catY, 'chicou-yawn').setScale(CAT_IMAGE_SCALE);
        this.yawnCat.setVisible(false);
        this.sleepCat = this.add.image(catX, height * 0.85, 'chicou-sleep').setScale(CAT_IMAGE_SCALE);
        this.sleepCat.setVisible(false);
        this.dialogueLao = this.add.image(width / 2, height / 2, 'dialog-lao')
            .setDisplaySize(width, height)
            .setDepth(10)
            .setAlpha(0.8)
            .setVisible(false);
        this.dialogueChicou = this.add.image(width / 2, height / 2, 'dialog-chicou')
            .setDisplaySize(width, height)
            .setDepth(10)
            .setAlpha(0.8)
            .setVisible(false);
        this.dialogueText = this.add.text(width / 2, height * 0.48, '', {
            fontFamily: 'Arial, sans-serif',
            fontSize: '30px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4,
            align: 'center',
            wordWrap: { width: width * 0.5, useAdvancedWrap: true },
            lineSpacing: 8,
            resolution: 2
        }).setOrigin(0.5).setDepth(11).setVisible(false);
        this.scaredCat = this.add.sprite(catX, catY, 'chicou-actions-sheet', 0).setScale(CAT_ACTION_SCALE).setFlipX(true);
        this.scaredCat.setVisible(false);
        this.dog = this.add.sprite(width + 120, catY, 'lao-run-sheet', 0).setFlipX(true);
        this.dog.setVisible(false);
        this.dogAction = this.add.sprite(width + 120, catY, 'lao-actions-sheet', 0).setScale(0.7).setFlipX(true);
        this.dogAction.setVisible(false);
        this.running = false;
        this.cinematicTimer = null;
        this.cinematicActive = false;
        this.distanceTravelled = 0;
        this.bougouPlayed = false;
        this.bougouActive = false;
        this.bougouTimer = null;

        this.input.keyboard.on('keydown', (event) =>
        {
            if (this.cinematicActive && this.dialogueState !== 'none' && !event.repeat)
            {
                if (event.code === 'Space' || event.code === 'Enter')
                {
                    this.advanceDialogue();
                }
            }
        });

        this.input.on('pointerdown', () =>
        {
            if (this.cinematicActive && this.dialogueState !== 'none')
            {
                this.advanceDialogue();
            }
        });
    }

    clearBougouTimer ()
    {
        if (this.bougouTimer)
        {
            this.bougouTimer.remove();
            this.bougouTimer = null;
        }

        this.bougouActive = false;

        if (this.bougouBubble)
        {
            this.bougouBubble.setVisible(false);
        }
    }

    clearIdleTimer ()
    {
        if (this.idleTimer)
        {
            this.idleTimer.remove();
            this.idleTimer = null;
        }
    }

    scheduleIdle ()
    {
        this.clearIdleTimer();

        this.idleTimer = this.time.delayedCall(SIT_DELAY, () =>
        {
            this.idleTimer = null;

            if (this.running || this.cinematicActive)
            {
                return;
            }

            this.idleCat.setFlipX(false);
            this.idleCat.setScale(CAT_ACTION_SCALE);
            this.idleCat.setY(this.scale.height * 0.82);
            this.idleCat.setVisible(true);
            this.idleCat.play('chicou-breathe-sit', true);

            this.idleTimer = this.time.delayedCall(SLEEP_DELAY - SIT_DELAY, () =>
            {
                this.idleTimer = null;

                if (this.running || this.cinematicActive)
                {
                    return;
                }

                this.startYawning();
            });
        });
    }

    startYawning ()
    {
        this.idleCat.stop();
        this.idleCat.setVisible(false);
        this.scaredCat.stop();
        this.scaredCat.setVisible(false);
        this.yawnCat.setVisible(true);

        this.idleTimer = this.time.delayedCall(YAWN_DURATION, () =>
        {
            this.idleTimer = null;

            if (this.running || this.cinematicActive)
            {
                return;
            }

            this.yawnCat.setVisible(false);
            this.sleepCat.setVisible(true);
        });
    }

    startRunning ()
    {
        this.clearIdleTimer();
        this.clearBougouTimer();

        this.idleCat.stop();
        this.idleCat.setVisible(false);
        this.scaredCat.stop();
        this.scaredCat.setVisible(false);
        this.yawnCat.setVisible(false);
        this.sleepCat.setVisible(false);
        this.runner.setVisible(true);
        this.runner.play('chicou-run', true);
        this.running = true;

        if (!this.bougouPlayed)
        {
            this.bougouPlayed = true;
            this.bougouActive = true;
            this.bougouBubble.setPosition(this.runner.x + 40 * RUN_SCALE, this.runner.y - 70 * RUN_SCALE);
            this.bougouBubble.setVisible(true);
            this.bougouTimer = this.time.delayedCall(BOUGOU_DURATION, () =>
            {
                this.bougouTimer = null;
                this.bougouActive = false;
                this.bougouBubble.setVisible(false);
            });
        }
    }

    stopRunning ()
    {
        this.clearIdleTimer();
        this.clearBougouTimer();
        this.running = false;
        this.runner.stop();
        this.runner.setVisible(false);
        this.yawnCat.setVisible(false);
        this.sleepCat.setVisible(false);
        this.scaredCat.stop();
        this.scaredCat.setVisible(false);
        this.idleCat.setFlipX(false);
        this.idleCat.setScale(CAT_ACTION_SCALE);
        this.idleCat.setY(this.scale.height * 0.82);
        this.idleCat.setVisible(true);
        this.idleCat.play('chicou-breathe-stand', true);
        this.scheduleIdle();
    }

    clearCinematicTimer ()
    {
        if (this.cinematicTimer)
        {
            this.cinematicTimer.remove();
            this.cinematicTimer = null;
        }
    }

    startCinematic ()
    {
        if (this.cinematicActive)
        {
            return;
        }

        this.cinematicActive = true;
        this.clearIdleTimer();
        this.clearBougouTimer();
        this.clearCinematicTimer();
        this.tweens.killTweensOf(this.dog);
        this.running = false;
        this.runner.stop();
        this.runner.setVisible(false);
        this.yawnCat.setVisible(false);
        this.sleepCat.setVisible(false);
        this.scaredCat.stop();
        this.scaredCat.setVisible(false);
        this.idleCat.stop();
        this.idleCat.setFlipX(false);
        this.idleCat.setScale(CAT_ACTION_SCALE);
        this.idleCat.setY(this.scale.height * 0.82);
        this.idleCat.setVisible(true);
        this.idleCat.play('chicou-breathe-stand', true);

        const { width, height } = this.scale;

        this.dog.setPosition(width + 120, height * 0.82);
        this.dog.setFlipX(true);
        this.dog.setVisible(true);
        this.dog.play('lao-run', true);
        this.dogAction.stop();
        this.dogAction.setVisible(false);

        this.tweens.add({
            targets: this.dog,
            x: width * 0.68,
            duration: 1000,
            ease: 'Linear',
            onComplete: () => this.brakeDog()
        });
    }

    brakeDog ()
    {
        const { width } = this.scale;

        this.dog.play('lao-brake', true);
        this.tweens.add({
            targets: this.dog,
            x: width * 0.54,
            duration: 400,
            ease: 'Cubic.easeOut',
            onComplete: () =>
            {
                this.dog.stop();
                this.dog.setFrame(7);
                this.cinematicTimer = this.time.delayedCall(250, () =>
                {
                    this.cinematicTimer = null;
                    this.barkDog();
                });
            }
        });
    }

    barkDog ()
    {
        this.dog.setVisible(false);
        this.dogAction.setPosition(this.dog.x, this.dog.y);
        this.dogAction.setFlipX(true);
        this.dogAction.setVisible(true);
        this.dogAction.play('lao-bark-action', true);
        this.idleCat.stop();
        this.idleCat.setVisible(false);
        this.scaredCat.setPosition(this.idleCat.x, this.idleCat.y);
        this.scaredCat.setScale(CAT_ACTION_SCALE);
        this.scaredCat.setFlipX(true);
        this.scaredCat.setVisible(true);
        this.scaredCat.once(Phaser.Animations.Events.ANIMATION_COMPLETE_KEY + 'chicou-scared', () =>
        {
            this.scaredCat.stop();
            this.scaredCat.setFrame(CAT_SCARED_END);
        });
        this.scaredCat.play('chicou-scared', true);

        this.cinematicTimer = this.time.delayedCall(1000, () =>
        {
            this.cinematicTimer = null;
            this.happyDog();
        });
    }

    happyDog ()
    {
        this.dogAction.play('lao-happy', true);

        this.cinematicTimer = this.time.delayedCall(1500, () =>
        {
            this.cinematicTimer = null;
            this.breatheDog();
        });
    }

    breatheDog ()
    {
        this.dogAction.play('lao-breathe-sit', true);
        this.startDialogue();
    }

    startDialogue ()
    {
        this.dialogueState = 'chicou';
        this.dialogueChicou.setVisible(true);
        this.dialogueLao.setVisible(false);
        this.startTypewriter(CHICOU_DIALOGUE);
    }

    startTypewriter (text)
    {
        this.dialogueFullText = text;
        this.dialogueCharIndex = 0;
        this.dialogueText.setText('').setVisible(true);

        if (this.typewriterTimer)
        {
            this.typewriterTimer.remove();
        }

        this.typewriterTimer = this.time.addEvent({
            delay: 50,
            callback: () =>
            {
                this.dialogueCharIndex++;
                this.dialogueText.setText(this.dialogueFullText.substring(0, this.dialogueCharIndex));

                if (this.dialogueCharIndex >= this.dialogueFullText.length)
                {
                    this.typewriterTimer.remove();
                    this.typewriterTimer = null;
                }
            },
            loop: true
        });
    }

    advanceDialogue ()
    {
        if (this.typewriterTimer)
        {
            this.typewriterTimer.remove();
            this.typewriterTimer = null;
            this.dialogueText.setText(this.dialogueFullText);
            return;
        }

        if (this.dialogueState === 'chicou')
        {
            this.dialogueState = 'lao';
            this.dialogueChicou.setVisible(false);
            this.dialogueLao.setVisible(true);
            this.startTypewriter(LAO_DIALOGUE);
        }
        else if (this.dialogueState === 'lao')
        {
            this.endDialogue();
        }
    }

    endDialogue ()
    {
        this.dialogueState = 'none';
        this.dialogueChicou.setVisible(false);
        this.dialogueLao.setVisible(false);
        this.dialogueText.setVisible(false);
        this.cinematicActive = false;
        this.distanceTravelled = 0;

        if (this.typewriterTimer)
        {
            this.typewriterTimer.remove();
            this.typewriterTimer = null;
        }

        this.dogAction.setVisible(false);
        this.idleCat.setVisible(true);
        this.idleCat.play('chicou-breathe-stand', true);
        this.scheduleIdle();
    }

    update (time, delta)
    {
        if (this.cinematicActive)
        {
            return;
        }

        const forward = this.cursors.right.isDown || this.keys.D.isDown || this.input.pointer1.isDown;
        const stop = this.cursors.left.isDown || this.keys.A.isDown || this.cursors.space.isDown;

        if (forward && !stop)
        {
            if (!this.running)
            {
                this.startRunning();
            }

            const distance = 0.1 * delta;

            this.scrollBackground.tilePositionX += distance;

            if (!this.bougouActive)
            {
                this.distanceTravelled += distance;

                if (this.distanceTravelled >= CINEMATIC_DISTANCE)
                {
                    this.startCinematic();
                }
            }
        }
        else if (this.running || (stop && (this.yawnCat.visible || this.sleepCat.visible)))
        {
            this.stopRunning();
        }
    }
}

const game = new Phaser.Game({
    type: Phaser.AUTO,
    backgroundColor: '#000000',
    scale: {
        parent: 'game',
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 1024,
        height: 576
    },
    scene: [ Game ]
});

if (import.meta.hot)
{
    import.meta.hot.dispose(() => game.destroy(true));
}
