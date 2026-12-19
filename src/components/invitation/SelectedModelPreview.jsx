import { useEffect, useRef, useState } from "react";
import { REGISTRATION_MODELS } from "@/lib/registration-catalog";

const PHONE_WIDTH = 390;
const PHONE_HEIGHT = 844;

export default function SelectedModelPreview({ wedding, guestName, className = "h-full w-full", phoneFrame = true, onSelection, rsvpEnabled = wedding?.rsvp_enabled !== false }) {
  const selectedModel = REGISTRATION_MODELS.find((model) => model.id === wedding?.selected_model_id);

  const boxRef = useRef(null);
  const iframeRef = useRef(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const update = () => {
      const width = box.clientWidth;
      if (width > 0) setScale(width / PHONE_WIDTH);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(box);
    return () => observer.disconnect();
  }, [phoneFrame]);

  useEffect(() => {
    const handleSelection = (event) => {
      if (event.data?.type !== "unique-invite-select") return;
      onSelection?.(event.data.selection);
    };
    window.addEventListener("message", handleSelection);
    return () => window.removeEventListener("message", handleSelection);
  }, [onSelection]);

  const sendLiveUpdate = () => {
    if (!iframeRef.current) return;
    iframeRef.current.contentWindow?.postMessage({
      type: "unique-invite-live-update",
      wedding: {
        partner_one: wedding?.partner_one || "",
        partner_two: wedding?.partner_two || "",
        wedding_date: wedding?.wedding_date || "",
        ceremony_time: wedding?.ceremony_time || "",
        venue_name: wedding?.venue_name || "",
        venue_city: wedding?.venue_city || "",
        venue_address: wedding?.venue_address || "",
        invitation_title: wedding?.invitation_title || "Nous nous marions",
        closing_message: wedding?.closing_message || "",
        dress_code: wedding?.dress_code || "",
        dress_code_note: wedding?.dress_code_note || "",
        rsvp_deadline: wedding?.rsvp_deadline || "",
        rsvp_enabled: rsvpEnabled,
        schedule: wedding?.schedule || [],
        model_settings: wedding?.model_settings || {},
      },
    }, "*");
  };

  useEffect(() => {
    sendLiveUpdate();
  }, [wedding, phoneFrame]);

  useEffect(() => {
    const handleBridgeReady = (event) => {
      if (event.data?.type !== 'unique-invite-ready') return;
      if (event.data.modelId && selectedModel?.id && event.data.modelId !== selectedModel.id) return;
      sendLiveUpdate();
    };
    window.addEventListener('message', handleBridgeReady);
    return () => window.removeEventListener('message', handleBridgeReady);
  }, [wedding, rsvpEnabled, selectedModel?.id]);

  if (!selectedModel) return null;

  if (!phoneFrame) {
    return (
      <iframe
        title={`Faire-part ${selectedModel.name}`}
        ref={iframeRef}
        onLoad={sendLiveUpdate}
        src={`${selectedModel.src}?mode=public&slug=${encodeURIComponent(wedding?.slug || "")}`}
        className="h-full w-full border-0"
        style={{ background: "#f5f2ea" }}
      />
    );
  }

  return (
    <div className="flex h-full w-full items-center justify-center overflow-hidden bg-transparent p-2">
      <div
        className="block w-full max-w-[240px] rounded-[2rem] border border-[#d6b370]/45 bg-[#0c1a15] p-2 shadow-2xl"
      >
        <div
          ref={boxRef}
          className="relative w-full overflow-hidden rounded-[1.5rem] bg-[#10281f]"
          style={{ aspectRatio: `${PHONE_WIDTH} / ${PHONE_HEIGHT}` }}
        >
          {scale > 0 && (
            <iframe
              title={`Faire-part ${selectedModel.name}`}
              ref={iframeRef}
              onLoad={sendLiveUpdate}
              src={`${selectedModel.src}?mode=preview&rsvp_enabled=${rsvpEnabled ? "1" : "0"}`}
              scrolling="no"
              tabIndex={0}
              allow="autoplay; fullscreen"
              className="absolute left-0 top-0 border-0"
              style={{
                width: PHONE_WIDTH,
                height: PHONE_HEIGHT,
                transform: `scale(${scale})`,
                transformOrigin: "top left",
                background: "#f5f2ea",
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
