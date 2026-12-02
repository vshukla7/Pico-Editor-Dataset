import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { SceneTooMany, SceneCards, SceneQuestions, SceneLittleTime, SceneDarkTasks, SceneAppOrb, SceneWeeksSeconds, SceneCollaborate, SceneInvite, SceneInvited, SceneDataRoom, SceneAIPowered, SceneLogo } from "./components/Scenes.jsx";

export const ayphic = {
  schemaVersion: 1,
  width: 1920,
  height: 1080,
  fps: 30,
  durationInFrames: 1121,
  backgroundColor: "#ffffff",
  tracks: [{ id: "T1", name: "Visual Track 1" }]
};

const box = { position: "absolute", left: 0, top: 0, width: 1280, height: 720, transform: "scale(1.5)", transformOrigin: "0 0", overflow: "hidden" };

export default function AyphicProject() {
  return (
    <AbsoluteFill style={{ backgroundColor: "#ffffff" }}>
      <Sequence from={0} durationInFrames={60}>
        <div data-ayphic-id="el_too_many" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Too many" style={box}><SceneTooMany /></div>
      </Sequence>
      <Sequence from={60} durationInFrames={60}>
        <div data-ayphic-id="el_search_cards" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Search Cards Stack" style={box}><SceneCards /></div>
      </Sequence>
      <Sequence from={120} durationInFrames={60}>
        <div data-ayphic-id="el_questions" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="questions" style={box}><SceneQuestions /></div>
      </Sequence>
      <Sequence from={180} durationInFrames={60}>
        <div data-ayphic-id="el_too_little_time" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Too little time" style={box}><SceneLittleTime /></div>
      </Sequence>
      <Sequence from={240} durationInFrames={120}>
        <div data-ayphic-id="el_dark_tasks" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Dark Tasks and Search Bar" style={box}><SceneDarkTasks /></div>
      </Sequence>
      <Sequence from={360} durationInFrames={90}>
        <div data-ayphic-id="el_app_orb" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="App UI and Orb" style={box}><SceneAppOrb /></div>
      </Sequence>
      <Sequence from={450} durationInFrames={150}>
        <div data-ayphic-id="el_weeks_seconds" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="From weeks to seconds" style={box}><SceneWeeksSeconds /></div>
      </Sequence>
      <Sequence from={600} durationInFrames={120}>
        <div data-ayphic-id="el_collaborate" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Collaborate and Tag" style={box}><SceneCollaborate /></div>
      </Sequence>
      <Sequence from={720} durationInFrames={30}>
        <div data-ayphic-id="el_invite" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Invite" style={box}><SceneInvite /></div>
      </Sequence>
      <Sequence from={750} durationInFrames={60}>
        <div data-ayphic-id="el_user_invited" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="User invited Confetti" style={box}><SceneInvited /></div>
      </Sequence>
      <Sequence from={810} durationInFrames={90}>
        <div data-ayphic-id="el_data_room" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Data Room Trusted sources" style={box}><SceneDataRoom /></div>
      </Sequence>
      <Sequence from={900} durationInFrames={150}>
        <div data-ayphic-id="el_ai_powered" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="AI-Powered Investor Relations" style={box}><SceneAIPowered /></div>
      </Sequence>
      <Sequence from={1050} durationInFrames={71}>
        <div data-ayphic-id="el_logo" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Virgil Logo" style={box}><SceneLogo /></div>
      </Sequence>
    </AbsoluteFill>
  );
}
