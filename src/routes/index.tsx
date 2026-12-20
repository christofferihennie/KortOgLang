import { Header } from "@/components/header";
import { Show, SignIn } from "@clerk/tanstack-react-start"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/")({
  staticData: {
    title: "KortOgLang",
  },
  component: Home,
})

function Home() {
  return (
    <>
      <Header />
      <Show when="signed-out">
        <SignIn />
      </Show>
    </>
  )
}
