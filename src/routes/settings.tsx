import { Header } from "@/components/header";
import { UserAvatar, UserButton, UserProfile } from "@clerk/tanstack-react-start";
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/settings")({
  staticData: {
    title: "Innstillinger",
  },
  beforeLoad: ({ context }) => {
    if (!context.userId) {
      throw redirect({ to: "/" });
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <Header leftComponent={<UserButton />} />
      <div>Hello "/settings"!</div>
    </>
  );
}
