import Testimonial from "@/_components/Testimonial";
import { getLatestTrips } from "@/actions/actions";
import { getUserData } from "@/lib/auth";
import HeroSection from "../_components/HeroSection";
import Post from "../_components/Post";

export default async function Home() {
  const user = await getUserData();
  const posts = await getLatestTrips();
  return (
    <>
      <HeroSection user={user} />
      <div className="min-h-80 bg-gradient-to-b from-primary/10 to-background py-12 px-4 sm:px-6 lg:px-8">
        {posts.map((item) => (
          <Post
            currUser={user}
            key={item.id}
            postData={item}
            user={item.user}
          />
        ))}
      </div>
      <Testimonial />
    </>
  );
}
