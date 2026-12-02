import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Video } from "@remotion/media";
import CreamTypographyCard from "./src/components/CreamTypographyCard";
import GmailEmailCard from "./src/components/GmailEmailCard";
import OpenAICard from "./src/components/OpenAICard";
import CosmosMotion from "./src/components/CosmosMotion";
import MediaClip from "./src/components/MediaClip";

export const ayphic = {
  schemaVersion: 1,
  width: 1080,
  height: 1920,
  fps: 30,
  durationInFrames: 2497,
  backgroundColor: "#000000",
  tracks: [
    { id: "T2", name: "Visuals & B-Roll", type: "video" },
    { id: "T1", name: "voiceover", type: "video" },
  ],
};

const ASSETS = {
  SAM_HEADSHOT: "/uploads/ai-image-1796015277088-7o2ij2.png",
  OPPENHEIMER_PIPE: "/uploads/ai-image-1796015286903-zn6wtk.png",
  SAM_PODIUM: "/uploads/ai-image-1796015298269-fhlbz8.png",
  SAM_BABY: "/uploads/ai-image-1796015308721-1fzb3n.png",
  BOOK_PROMETHEUS: "/uploads/ai-image-1796015319678-k514s6.png",
  ELON_MUSK_BW: "/uploads/ai-image-1796015330265-x59niq.png",
  TRINITY_TOWER: "/uploads/ai-image-1796015375310-bbwkoq.png",
  SAM_STAGE: "/uploads/ai-image-1796015426734-y5rjfu.png",
  SAM_CONGRESS: "/uploads/ai-image-1796015446319-ajq38i.png",
  OPPENHEIMER_HAT: "/uploads/ai-image-1796015457358-gqhv1p.png",
  SAM_YOUNG_BW: "/uploads/ai-image-1796015494822-1em1mg.png",
  NOLAN_OSCAR: "/uploads/ai-image-1796015529058-onxkh9.png",
  EDWARD_TELLER: "/uploads/ai-image-1796015559646-qyvr6o.png",
  ILYA_SUTSKEVER: "/uploads/ai-image-1796015632568-a9btbr.png",
  VID_TYPING: "https://videos.pexels.com/video-files/6037662/6037662-hd_720_1366_25fps.mp4",
  VID_CODING: "https://videos.pexels.com/video-files/12893579/12893579-hd_720_1280_24fps.mp4",
  VID_FIRE_GOLD: "https://videos.pexels.com/video-files/9666938/9666938-hd_1080_1920_25fps.mp4",
  VID_EXPLOSION: "https://videos.pexels.com/video-files/19036346/19036346-hd_1080_1920_30fps.mp4",
  VID_BOOK_PAGES: "https://videos.pexels.com/video-files/11384843/11384843-hd_1080_1920_25fps.mp4",
  VID_STAGE_TALK: "https://videos.pexels.com/video-files/8246857/8246857-hd_1080_1920_25fps.mp4",
};

export default function AyphicProject() {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      {/* Original Voiceover Track (Muted visually, audio active) */}
      <Sequence from={0} durationInFrames={2497} name="Voiceover Audio">
        <div
          data-ayphic-id="el_b63480e0"
          data-ayphic-type="video"
          data-ayphic-track="T1"
          data-ayphic-name="Voiceover Audio"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1080,
            height: 1920,
            zIndex: 0,
            opacity: 0,
          }}
        >
          <Video
            src="/uploads/6b02811250a652eff934d687/videos/1796015031039-vguihskr.mp4"
            trimBefore={0}
            objectFit="cover"
            style={{ width: "100%", height: "100%" }}
            volume={1}
            playbackRate={1}
          />
        </div>
      </Sequence>

      {/* 0s - 1.0s: Sam Altman B&W Headshot */}
      <Sequence from={0} durationInFrames={30} name="Sam Altman Intro">
        <div data-ayphic-id="sc_01_sam_intro" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Sam Altman Intro">
          <MediaClip
            src={ASSETS.SAM_HEADSHOT}
            grayscale={true}
            scaleFrom={1.0}
            scaleTo={1.06}
            textMode="subtitle"
            subtitleText="Sam Altman"
            verticalPos="lower"
          />
        </div>
      </Sequence>

      {/* 1.0s - 2.8s: Oppenheimer Pipe B&W */}
      <Sequence from={30} durationInFrames={55} name="Oppenheimer Intro">
        <div data-ayphic-id="sc_02_opp_intro" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Oppenheimer Intro">
          <MediaClip
            src={ASSETS.OPPENHEIMER_PIPE}
            grayscale={true}
            scaleFrom={1.02}
            scaleTo={1.08}
            brightness={0.95}
            textMode="hero"
            heroText="Oppenheimer"
            heroVariant="boldSans"
            heroSize={106}
            verticalPos="upper"
          />
        </div>
      </Sequence>

      {/* 2.8s - 4.7s: Sam at Podium */}
      <Sequence from={85} durationInFrames={57} name="Doing It On Purpose">
        <div data-ayphic-id="sc_03_podium" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Doing It On Purpose">
          <MediaClip
            src={ASSETS.SAM_PODIUM}
            grayscale={true}
            scaleFrom={1.0}
            scaleTo={1.07}
            textMode="subtitle"
            subtitleText="and he is doing it on purpose."
            verticalPos="upper"
          />
        </div>
      </Sequence>

      {/* 4.7s - 6.0s: Cream Card - It starts with the */}
      <Sequence from={142} durationInFrames={38} name="It Starts With The">
        <div data-ayphic-id="sc_04_cream_starts" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="It Starts With The">
          <CreamTypographyCard
            segments={[
              { text: "It starts", variant: "sans", delayFrames: 0 },
              { text: "with", variant: "sans", delayFrames: 6 },
              { text: "the", variant: "serifItalic", delayFrames: 12, fontSize: 68 },
            ]}
          />
        </div>
      </Sequence>

      {/* 6.0s - 7.0s: Baby Sam - he was born */}
      <Sequence from={180} durationInFrames={29} name="He Was Born">
        <div data-ayphic-id="sc_05_baby_sam" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="He Was Born">
          <MediaClip
            src={ASSETS.SAM_BABY}
            scaleFrom={1.02}
            scaleTo={1.08}
            textMode="hero"
            eyebrow="he was"
            heroText="born"
            heroVariant="serifItalic"
            heroSize={118}
            verticalPos="lower"
          />
        </div>
      </Sequence>

      {/* 7.0s - 8.1s: Young Sam - 22nd of April */}
      <Sequence from={209} durationInFrames={34} name="22nd of April">
        <div data-ayphic-id="sc_06_april_22" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="22nd of April">
          <MediaClip
            src={ASSETS.SAM_YOUNG_BW}
            grayscale={true}
            scaleFrom={1.0}
            scaleTo={1.06}
            textMode="hero"
            heroText="22nd of April"
            heroVariant="serifItalic"
            heroSize={64}
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 8.1s - 9.0s: Same as Oppenheimer */}
      <Sequence from={243} durationInFrames={26} name="Same as Oppenheimer">
        <div data-ayphic-id="sc_07_same_opp" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Same as Oppenheimer">
          <MediaClip
            src={ASSETS.OPPENHEIMER_HAT}
            grayscale={true}
            brightness={0.65}
            textMode="subtitle"
            subtitleText="Same as Oppenheimer."
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 9.0s - 11.3s: Looked at Oppenheimer like his hero */}
      <Sequence from={269} durationInFrames={69} name="Like His Hero">
        <div data-ayphic-id="sc_08_hero" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Like His Hero">
          <MediaClip
            src={ASSETS.SAM_PODIUM}
            grayscale={false}
            scaleFrom={1.04}
            scaleTo={1.1}
            textMode="subtitle"
            subtitleText="He looked at Oppenheimer like his hero."
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 11.3s - 12.5s: When asked */}
      <Sequence from={338} durationInFrames={38} name="When Asked">
        <div data-ayphic-id="sc_09_when_asked" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="When Asked">
          <MediaClip
            src={ASSETS.SAM_STAGE}
            scaleFrom={1.0}
            scaleTo={1.05}
            textMode="subtitle"
            subtitleText="When asked"
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 12.5s - 13.5s: Book recommendation */}
      <Sequence from={376} durationInFrames={30} name="Book Recommendation">
        <div data-ayphic-id="sc_10_book_word" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Book Recommendation">
          <MediaClip
            src={ASSETS.VID_STAGE_TALK}
            mediaType="video"
            textMode="hero"
            heroText="book"
            heroVariant="boldSans"
            heroSize={120}
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 13.5s - 14.1s: Cream Card - he names */}
      <Sequence from={406} durationInFrames={16} name="He Names">
        <div data-ayphic-id="sc_11_he_names" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="He Names">
          <CreamTypographyCard
            segments={[{ text: "he names", variant: "sans", delayFrames: 0 }]}
          />
        </div>
      </Sequence>

      {/* 14.1s - 15.8s: American Prometheus Book */}
      <Sequence from={422} durationInFrames={51} name="American Prometheus">
        <div data-ayphic-id="sc_12_book_cover" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="American Prometheus">
          <MediaClip
            src={ASSETS.BOOK_PROMETHEUS}
            scaleFrom={1.0}
            scaleTo={1.08}
            textMode="subtitle"
            subtitleText="American Prometheus."
            verticalPos="lower"
          />
        </div>
      </Sequence>

      {/* 15.8s - 16.6s: The same biography */}
      <Sequence from={473} durationInFrames={25} name="Same Biography">
        <div data-ayphic-id="sc_13_same_bio" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Same Biography">
          <MediaClip
            src={ASSETS.VID_FIRE_GOLD}
            mediaType="video"
            textMode="subtitle"
            subtitleText="The same biography"
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 16.6s - 18.1s: Nolan based his movie */}
      <Sequence from={498} durationInFrames={44} name="Nolan Movie">
        <div data-ayphic-id="sc_14_nolan" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Nolan Movie">
          <MediaClip
            src={ASSETS.NOLAN_OSCAR}
            scaleFrom={1.0}
            scaleTo={1.07}
            textMode="subtitle"
            subtitleText="Nolan based his movie,"
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 18.1s - 19.7s: Cream Card - But not all of it */}
      <Sequence from={542} durationInFrames={48} name="But Not All Of It">
        <div data-ayphic-id="sc_15_not_all" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="But Not All Of It">
          <CreamTypographyCard
            segments={[
              { text: "But", variant: "sans", delayFrames: 0 },
              { text: "not all of it", variant: "sans", delayFrames: 10 },
            ]}
          />
        </div>
      </Sequence>

      {/* 19.7s - 20.2s: Starburst */}
      <Sequence from={590} durationInFrames={17} name="Starburst">
        <div data-ayphic-id="sc_16_starburst" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Starburst">
          <CosmosMotion variant="starburst" />
        </div>
      </Sequence>

      {/* 20.2s - 21.2s: Will of Destiny */}
      <Sequence from={607} durationInFrames={28} name="Will of Destiny">
        <div data-ayphic-id="sc_17_destiny" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Will of Destiny">
          <MediaClip
            src={ASSETS.VID_FIRE_GOLD}
            mediaType="video"
            brightness={0.65}
            textMode="hero"
            eyebrow="will of"
            heroText="destiny"
            heroVariant="boldSans"
            heroSize={114}
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 21.2s - 22.3s: Sam's been writing */}
      <Sequence from={635} durationInFrames={33} name="Sams Been Writing">
        <div data-ayphic-id="sc_18_writing" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Sams Been Writing">
          <MediaClip
            src={ASSETS.SAM_YOUNG_BW}
            grayscale={true}
            textMode="hero"
            eyebrow="Sam's been"
            heroText="writing"
            heroVariant="boldSans"
            heroSize={110}
            verticalPos="lower"
          />
        </div>
      </Sequence>

      {/* 22.3s - 23.6s: the narrative himself */}
      <Sequence from={668} durationInFrames={39} name="Narrative Himself">
        <div data-ayphic-id="sc_19_narrative" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Narrative Himself">
          <MediaClip
            src={ASSETS.SAM_HEADSHOT}
            grayscale={true}
            scaleFrom={1.08}
            scaleTo={1.16}
            textMode="subtitle"
            subtitleText="the narrative himself."
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 23.6s - 24.7s: In 2015 */}
      <Sequence from={707} durationInFrames={34} name="In 2015">
        <div data-ayphic-id="sc_20_2015" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="In 2015">
          <MediaClip
            src={ASSETS.SAM_STAGE}
            scaleFrom={1.0}
            scaleTo={1.05}
            textMode="hero"
            heroText="In 2015,"
            heroVariant="serifItalic"
            heroSize={58}
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 24.7s - 25.5s: Typing on keyboard */}
      <Sequence from={741} durationInFrames={25} name="He Emailed Typing">
        <div data-ayphic-id="sc_21_typing" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="He Emailed Typing">
          <MediaClip
            src={ASSETS.VID_TYPING}
            mediaType="video"
            textMode="subtitle"
            subtitleText="he emailed"
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 25.5s - 26.9s: Elon Musk B&W */}
      <Sequence from={766} durationInFrames={41} name="Elon Musk">
        <div data-ayphic-id="sc_22_elon" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Elon Musk">
          <MediaClip
            src={ASSETS.ELON_MUSK_BW}
            grayscale={true}
            scaleFrom={1.0}
            scaleTo={1.08}
            textMode="hero"
            eyebrow="he emailed"
            heroText="Elon Musk"
            heroVariant="serifItalic"
            heroSize={74}
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 26.9s - 30.0s: Gmail Email UI */}
      <Sequence from={807} durationInFrames={92} name="Gmail Email Card">
        <div data-ayphic-id="sc_23_gmail" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Gmail Email Card">
          <GmailEmailCard highlightStartFrame={18} />
        </div>
      </Sequence>

      {/* 30.0s - 32.9s: Cream Card - and if someone's going to make it */}
      <Sequence from={899} durationInFrames={87} name="Shouldnt Be Google">
        <div data-ayphic-id="sc_24_google" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Shouldnt Be Google">
          <CreamTypographyCard
            segments={[
              { text: "and if someone's", variant: "sans", delayFrames: 0 },
              { text: "going to make it", variant: "sans", delayFrames: 24, newLine: true },
              { text: "it shouldn't be google.", variant: "sans", delayFrames: 52, newLine: true },
            ]}
            baseFontSize={48}
          />
        </div>
      </Sequence>

      {/* 32.9s - 33.9s: He asks */}
      <Sequence from={986} durationInFrames={32} name="He Asks">
        <div data-ayphic-id="sc_25_he_asks" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="He Asks">
          <MediaClip
            src={ASSETS.ELON_MUSK_BW}
            grayscale={true}
            scaleFrom={1.06}
            scaleTo={1.12}
            textMode="subtitle"
            subtitleText="He asks"
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 33.9s - 35.2s: Coding B-roll */}
      <Sequence from={1018} durationInFrames={37} name="Start AI Project">
        <div data-ayphic-id="sc_26_coding" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Start AI Project">
          <MediaClip
            src={ASSETS.VID_CODING}
            mediaType="video"
            textMode="subtitle"
            subtitleText="whether they should start"
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 35.2s - 36.3s: Manhattan Project Trinity Tower */}
      <Sequence from={1055} durationInFrames={33} name="Manhattan Project">
        <div data-ayphic-id="sc_27_manhattan" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Manhattan Project">
          <MediaClip
            src={ASSETS.TRINITY_TOWER}
            grayscale={true}
            scaleFrom={1.0}
            scaleTo={1.08}
            textMode="hero"
            heroText="Manhattan"
            heroVariant="serif"
            heroSize={74}
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 36.3s - 37.2s: Silhouettes - for AI */}
      <Sequence from={1088} durationInFrames={29} name="For AI Silhouettes">
        <div data-ayphic-id="sc_28_for_ai" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="For AI Silhouettes">
          <CosmosMotion variant="silhouettes" caption="for AI." />
        </div>
      </Sequence>

      {/* 37.2s - 38.3s: Cream Card - 8 months later */}
      <Sequence from={1117} durationInFrames={33} name="8 Months Later">
        <div data-ayphic-id="sc_29_8months" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="8 Months Later">
          <CreamTypographyCard
            segments={[
              { text: "8", variant: "boldSans", delayFrames: 0, fontSize: 64 },
              { text: "months later", variant: "sans", delayFrames: 8 },
            ]}
          />
        </div>
      </Sequence>

      {/* 38.3s - 40.3s: OpenAI is born */}
      <Sequence from={1150} durationInFrames={58} name="OpenAI Is Born">
        <div data-ayphic-id="sc_30_openai" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="OpenAI Is Born">
          <OpenAICard title="OpenAI" subtitle="is born." />
        </div>
      </Sequence>

      {/* 40.3s - 43.1s: Oppenheimer knew exactly what he was building */}
      <Sequence from={1208} durationInFrames={84} name="Oppenheimer Knew">
        <div data-ayphic-id="sc_31_opp_knew" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Oppenheimer Knew">
          <MediaClip
            src={ASSETS.OPPENHEIMER_HAT}
            grayscale={true}
            scaleFrom={1.0}
            scaleTo={1.08}
            textMode="hero"
            eyebrow="Oppenheimer knew exactly"
            heroText="was building"
            heroVariant="serifItalic"
            heroSize={74}
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 43.1s - 47.4s: Now I am becoming the destroyer of worlds */}
      <Sequence from={1292} durationInFrames={131} name="Destroyer of Worlds">
        <div data-ayphic-id="sc_32_worlds" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Destroyer of Worlds">
          <MediaClip
            src={ASSETS.OPPENHEIMER_PIPE}
            grayscale={true}
            scaleFrom={1.12}
            scaleTo={1.24}
            brightness={0.82}
            textMode="hero"
            eyebrow="the destroyer of"
            heroText="worlds"
            heroVariant="boldSans"
            heroSize={118}
            verticalPos="lower"
          />
        </div>
      </Sequence>

      {/* 47.4s - 48.4s: So does Altman */}
      <Sequence from={1423} durationInFrames={30} name="So Does Altman">
        <div data-ayphic-id="sc_33_so_altman" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="So Does Altman">
          <MediaClip
            src={ASSETS.SAM_YOUNG_BW}
            grayscale={false}
            scaleFrom={1.0}
            scaleTo={1.06}
            textMode="subtitle"
            subtitleText="So does Altman."
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 48.4s - 52.9s: AI will probably lead to the end of the world */}
      <Sequence from={1453} durationInFrames={133} name="AI End of World">
        <div data-ayphic-id="sc_34_probably" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="AI End of World">
          <MediaClip
            src={ASSETS.SAM_STAGE}
            scaleFrom={1.02}
            scaleTo={1.1}
            textMode="hero"
            eyebrow="AI will"
            heroText="probably"
            heroVariant="boldSans"
            heroSize={112}
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 52.9s - 56.2s: Cream Card - what happened next */}
      <Sequence from={1586} durationInFrames={99} name="What Happened Next">
        <div data-ayphic-id="sc_35_next" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="What Happened Next">
          <CreamTypographyCard
            segments={[
              { text: "what happened", variant: "sans", delayFrames: 18 },
              { text: "next", variant: "sans", delayFrames: 42 },
            ]}
          />
        </div>
      </Sequence>

      {/* 56.2s - 57.2s: His own board */}
      <Sequence from={1685} durationInFrames={30} name="His Own Board">
        <div data-ayphic-id="sc_36_board" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="His Own Board">
          <MediaClip
            src={ASSETS.SAM_PODIUM}
            grayscale={false}
            textMode="subtitle"
            subtitleText="His own board"
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 57.2s - 57.9s: Fired him */}
      <Sequence from={1715} durationInFrames={22} name="Fired Him">
        <div data-ayphic-id="sc_37_fired" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Fired Him">
          <MediaClip
            src={ASSETS.SAM_CONGRESS}
            scaleFrom={1.0}
            scaleTo={1.07}
            textMode="hero"
            eyebrow="his own board"
            heroText="fired"
            heroVariant="boldSans"
            heroSize={122}
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 57.9s - 59.1s: Cream Card - with no warning */}
      <Sequence from={1737} durationInFrames={35} name="With No Warning">
        <div data-ayphic-id="sc_38_warning" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="With No Warning">
          <CreamTypographyCard
            segments={[
              { text: "with no", variant: "sans", delayFrames: 0 },
              { text: "warning.", variant: "sans", delayFrames: 12 },
            ]}
          />
        </div>
      </Sequence>

      {/* 59.1s - 60.6s: Oppenheimer got the same treatment */}
      <Sequence from={1772} durationInFrames={46} name="Same Treatment">
        <div data-ayphic-id="sc_39_treatment" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Same Treatment">
          <MediaClip
            src={ASSETS.OPPENHEIMER_HAT}
            grayscale={false}
            scaleFrom={1.0}
            scaleTo={1.08}
            textMode="hero"
            heroText="Oppenheimer"
            heroVariant="serifItalic"
            heroSize={74}
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 60.6s - 62.5s: Cream Card - and it ended his */}
      <Sequence from={1818} durationInFrames={56} name="And It Ended His">
        <div data-ayphic-id="sc_40_ended_his" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="And It Ended His">
          <CreamTypographyCard
            segments={[
              { text: "and it ended", variant: "sans", delayFrames: 0 },
              { text: "his career.", variant: "sans", delayFrames: 20 },
            ]}
          />
        </div>
      </Sequence>

      {/* 62.5s - 63.6s: His hearing was ended */}
      <Sequence from={1874} durationInFrames={35} name="Hearing Was Ended">
        <div data-ayphic-id="sc_41_hearing_ended" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Hearing Was Ended">
          <MediaClip
            src={ASSETS.OPPENHEIMER_HAT}
            grayscale={true}
            brightness={0.65}
            textMode="hero"
            eyebrow="His hearing was"
            heroText="ended"
            heroVariant="boldSans"
            heroSize={114}
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 63.6s - 65.4s: Edward Teller */}
      <Sequence from={1909} durationInFrames={53} name="Edward Teller">
        <div data-ayphic-id="sc_42_teller" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Edward Teller">
          <MediaClip
            src={ASSETS.EDWARD_TELLER}
            grayscale={true}
            scaleFrom={1.0}
            scaleTo={1.08}
            textMode="hero"
            heroText="Edward"
            heroVariant="serifItalic"
            heroSize={82}
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 65.4s - 67.0s: Book Pages - who'd worked under him */}
      <Sequence from={1962} durationInFrames={49} name="Worked Under Him">
        <div data-ayphic-id="sc_43_book_pages" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Worked Under Him">
          <MediaClip
            src={ASSETS.VID_BOOK_PAGES}
            mediaType="video"
            textMode="subtitle"
            subtitleText="who'd worked under him"
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 67.0s - 68.1s: Explosion - at Los Alamos */}
      <Sequence from={2011} durationInFrames={32} name="At Los Alamos">
        <div data-ayphic-id="sc_44_los_alamos" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="At Los Alamos">
          <MediaClip
            src={ASSETS.VID_EXPLOSION}
            mediaType="video"
            textMode="subtitle"
            subtitleText="at Los Alamos."
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 68.1s - 69.5s: Altman got the call */}
      <Sequence from={2043} durationInFrames={42} name="Altman Got The Call">
        <div data-ayphic-id="sc_45_got_call" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Altman Got The Call">
          <MediaClip
            src={ASSETS.SAM_STAGE}
            scaleFrom={1.02}
            scaleTo={1.08}
            textMode="subtitle"
            subtitleText="Altman got the call"
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 69.5s - 72.5s: Ilya Sutskever, his own chief scientist */}
      <Sequence from={2085} durationInFrames={91} name="Ilya Sutskever">
        <div data-ayphic-id="sc_46_ilya" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Ilya Sutskever">
          <MediaClip
            src={ASSETS.ILYA_SUTSKEVER}
            scaleFrom={1.0}
            scaleTo={1.08}
            textMode="hero"
            heroText="Ilya Sutskever,"
            heroVariant="serifItalic"
            heroSize={68}
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 72.5s - 74.7s: Altman isn't becoming Oppenheimer */}
      <Sequence from={2176} durationInFrames={66} name="Isnt Becoming Oppenheimer">
        <div data-ayphic-id="sc_47_isnt_becoming" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Isnt Becoming Oppenheimer">
          <MediaClip
            src={ASSETS.OPPENHEIMER_PIPE}
            grayscale={true}
            brightness={0.62}
            scaleFrom={1.05}
            scaleTo={1.12}
            textMode="hero"
            eyebrow="Altman isn't becoming"
            heroText="Oppenheimer"
            heroVariant="boldSans"
            heroSize={92}
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 74.7s - 75.9s: Cream Card - he already is. */}
      <Sequence from={2242} durationInFrames={36} name="He Already Is">
        <div data-ayphic-id="sc_48_already_is" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="He Already Is">
          <CreamTypographyCard
            segments={[
              { text: "he already is.", variant: "boldSans", delayFrames: 0, fontSize: 60 },
            ]}
          />
        </div>
      </Sequence>

      {/* 75.9s - 77.1s: Cream Card - We're just at the part */}
      <Sequence from={2278} durationInFrames={35} name="Just At The Part">
        <div data-ayphic-id="sc_49_just_part" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Just At The Part">
          <CreamTypographyCard
            segments={[
              { text: "We're just at the", variant: "sans", delayFrames: 0 },
              { text: "part", variant: "sans", delayFrames: 12 },
            ]}
          />
        </div>
      </Sequence>

      {/* 77.1s - 78.0s: in his story */}
      <Sequence from={2313} durationInFrames={27} name="In His Story">
        <div data-ayphic-id="sc_50_story" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="In His Story">
          <MediaClip
            src={ASSETS.SAM_STAGE}
            scaleFrom={1.0}
            scaleTo={1.07}
            textMode="hero"
            eyebrow="in his"
            heroText="story"
            heroVariant="boldSans"
            heroSize={126}
            verticalPos="center"
          />
        </div>
      </Sequence>

      {/* 78.0s - 79.9s: Galaxy - before his breakthrough */}
      <Sequence from={2340} durationInFrames={57} name="Before His Breakthrough">
        <div data-ayphic-id="sc_51_breakthrough" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Before His Breakthrough">
          <CosmosMotion variant="galaxy" caption="before his breakthrough" />
        </div>
      </Sequence>

      {/* 79.9s - 83.2s: Outro Logo */}
      <Sequence from={2397} durationInFrames={100} name="Outro">
        <div data-ayphic-id="sc_52_outro" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Outro">
          <CosmosMotion variant="outro" />
        </div>
      </Sequence>
    </AbsoluteFill>
  );
}
