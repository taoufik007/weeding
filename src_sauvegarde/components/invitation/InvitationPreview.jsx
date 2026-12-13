import InvitationCard from "@/components/invitation/InvitationCard";
import LuxeInvitation from "@/components/invitation/LuxeInvitation";

export default function InvitationPreview({ wedding, guestName, compact = true, preview = false }) {
  if (wedding?.theme?.variant === "luxe") {
    return (
      <LuxeInvitation
        wedding={wedding}
        guestName={guestName}
        compact={compact}
        preview={preview || !compact}
      />
    );
  }
  return <InvitationCard wedding={wedding} guestName={guestName} compact={compact} />;
}