import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Video } from "@remotion/media";
import { FadeIn } from "ayphic-animations";
import Scene1Calendar from "./components/Scene1Calendar.jsx";
import Scene2WhatsApp from "./components/Scene2WhatsApp.jsx";
import Scene3MeetDiscord from "./components/Scene3MeetDiscord.jsx";
import Scene4WorldMap from "./components/Scene4WorldMap.jsx";
import Scene5DesktopNotepad from "./components/Scene5DesktopNotepad.jsx";
export const ayphic = {
  schemaVersion: 1,
  width: 1920,
  height: 1080,
  fps: 30,
  durationInFrames: 732,
  backgroundColor: "#000000",
  tracks: [{
    id: "T1",
    name: "BGM",
    hidden: true
  }, {
    id: "T2",
    name: "Scenes A",
    type: "video"
  }, {
    id: "T3",
    name: "Scenes B",
    type: "video"
  }]
};
export default function AyphicProject() {
  return <AbsoluteFill style={{
    backgroundColor: "#000000"
  }}>
      <Sequence from={0} durationInFrames={732} name="SaveInta.com_AQMqGnWwB2lfg947EPvu_sueAu4y-InKnv8SV93H0Wp2P6J9FfvtARd4XbUtc99gCs4tNBzIbXNoUXqZKPmVg5_ZjQ_bks_8k5YIRuw.mp4">
        <div data-ayphic-id="el_0777a1e5" data-ayphic-type="video" data-ayphic-track="T1" data-ayphic-name="SaveInta.com_AQMqGnWwB2lfg947EPvu_sueAu4y-InKnv8SV93H0Wp2P6J9FfvtARd4XbUtc99gCs4tNBzIbXNoUXqZKPmVg5_ZjQ_bks_8k5YIRuw.mp4" style={{
        position: "absolute",
        left: 420,
        top: 0,
        width: 1080,
        height: 1080,
        zIndex: 0,
        display: "none"
      }}>
          <Video src="/uploads/6b02811250a652eff934d687/videos/1795963021090-tc1zmkq3.mp4" trimBefore={0} objectFit="cover" style={{
          width: "100%",
          height: "100%"
        }} volume={1} playbackRate={1} />
        </div>
      </Sequence>

      <Sequence from={0} durationInFrames={106} name="Scene 1: Calendar">
        <div data-ayphic-id="el_scene1_calendar" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Scene 1: Calendar" style={{
        position: "absolute",
        left: 2,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 10,
        x: 2,
        y: 0,
        clipPath: "none"
      }}>
          <Scene1Calendar popupTitle="IF THIS..." event1Title="Night is Not" event2Title="FOREVER" ownerName="Subhan Fadarma Rahman" dateLabel="November 14, 2026" event1Color="#e07f78" event2Color="#ecc75a" accentStripe="#4fc3f7" backgroundColor="#131314" speed={1.0} />
        </div>
      </Sequence>

      <Sequence from={88} durationInFrames={86} name="Scene 2: WhatsApp Chats">
        <div data-ayphic-id="el_scene2_whatsapp" data-ayphic-track="T3" data-ayphic-type="motion" data-ayphic-name="Scene 2: WhatsApp Chats" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 20
      }}>
          <Scene2WhatsApp searchQuery="At least we are" topChatName="TOGETHER!!" accentColor="#25d366" backgroundColor="#111b21" subzAvatarUrl="https://images.pexels.com/photos/28181734/pexels-photo-28181734.jpeg?auto=compress&cs=tinysrgb&w=1080&h=1080&fit=crop" groupAvatarUrl="https://images.pexels.com/photos/426976/pexels-photo-426976.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" walker1AvatarUrl="https://images.pexels.com/photos/2416871/pexels-photo-2416871.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" walker2AvatarUrl="https://images.pexels.com/photos/33342192/pexels-photo-33342192.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" walker3AvatarUrl="https://images.pexels.com/photos/2247678/pexels-photo-2247678.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" speed={1.0} />
        </div>
      </Sequence>

      <Sequence from={168} durationInFrames={162} name="Scene 3: Meet & Discord">
        <div data-ayphic-id="el_scene3_meet_discord" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Scene 3: Meet & Discord" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 30
      }}>
          <FadeIn duration={6}>
            <Scene3MeetDiscord meetingCode="10:29 AM | Iknow-Imnot-alone" discordChannel="fireside-chat" discordTitle="I know I'm not alone" listenersLabel="31 people (3 speaking)" subzAvatarUrl="https://images.pexels.com/photos/28181734/pexels-photo-28181734.jpeg?auto=compress&cs=tinysrgb&w=1080&h=1080&fit=crop" aloneWebcamUrl="https://images.pexels.com/photos/6609466/pexels-photo-6609466.jpeg?auto=compress&cs=tinysrgb&w=1080&h=1920&fit=crop" alanAvatarUrl="https://images.pexels.com/photos/4396605/pexels-photo-4396605.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" noorieAvatarUrl="https://images.pexels.com/photos/3054535/pexels-photo-3054535.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" tile2AvatarUrl="https://images.pexels.com/photos/2416871/pexels-photo-2416871.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" tile3AvatarUrl="https://images.pexels.com/photos/2894944/pexels-photo-2894944.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" accentCyan="#38bdf8" speed={1.0} />
          </FadeIn>
        </div>
      </Sequence>

      <Sequence from={318} durationInFrames={264} name="Scene 4: World Map Network">
        <div data-ayphic-id="el_scene4_world_map" data-ayphic-track="T3" data-ayphic-type="motion" data-ayphic-name="Scene 4: World Map Network" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 40
      }}>
          <Scene4WorldMap heroLine1="ANYWHERE" heroLine2="WHENEVER" arcColor="#38bdf8" wallpaperUrl="https://images.pexels.com/photos/19879628/pexels-photo-19879628.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" worldMapUrl="https://images.pexels.com/photos/41949/earth-earth-at-night-night-lights-41949.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" norwayPhotoUrl="https://images.pexels.com/photos/2247677/pexels-photo-2247677.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" indonesiaPhotoUrl="https://images.pexels.com/photos/426976/pexels-photo-426976.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" brazilPhotoUrl="https://images.pexels.com/photos/29755921/pexels-photo-29755921.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" indiaPhotoUrl="https://images.pexels.com/photos/8170126/pexels-photo-8170126.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" japanPhotoUrl="https://images.pexels.com/photos/2240772/pexels-photo-2240772.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" speed={1.0} />
        </div>
      </Sequence>

      <Sequence from={570} durationInFrames={162} name="Scene 5: Desktop Notepad Finale">
        <div data-ayphic-id="el_scene5_desktop_notepad" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Scene 5: Desktop Notepad Finale" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 50
      }}>
          <FadeIn duration={8}>
            <Scene5DesktopNotepad tabTitle="Subz Motion.txt" initialText="I'M ALONE" finalText="I'M NOT ALONE" wallpaperUrl="https://images.pexels.com/photos/19879628/pexels-photo-19879628.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" worldMapUrl="https://images.pexels.com/photos/41949/earth-earth-at-night-night-lights-41949.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" alanAvatarUrl="https://images.pexels.com/photos/4396605/pexels-photo-4396605.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" subzAvatarUrl="https://images.pexels.com/photos/28181734/pexels-photo-28181734.jpeg?auto=compress&cs=tinysrgb&w=1080&h=1080&fit=crop" noorieAvatarUrl="https://images.pexels.com/photos/3054535/pexels-photo-3054535.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" speed={1.0} />
          </FadeIn>
        </div>
      </Sequence>
    </AbsoluteFill>;
}
