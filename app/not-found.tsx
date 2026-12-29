import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex h-screen flex-col items-center justify-center">
      <div className="leading-7">
        <h1 className="title-md font-medium">404 Not Found</h1>
        <p className="mt-2">Oh no! You just got lost 😱!</p>
        <p>
          Don&apos;t worry I got you!{" "}
          <Link href="/" className="font-medium text-brand hover:underline">Click here</Link>{" "}
          to go back home.
        </p>
      </div>
    </div>
  );
}
