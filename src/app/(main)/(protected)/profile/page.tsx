import React, { use } from "react";
import { ProfilePicUpload } from "./_components/ProfilePicUpload";
import { getUser } from "@/lib/auth";
import ProfileDetails from "./_components/ProfileDetails";
import { getUserProfileInfo } from "@/actions/userActions";

async function page() {
  const user = await getUser();
  const userData = await getUserProfileInfo();
  return (
    <div className="container mx-auto py-8">
      <ProfilePicUpload
        currentUser={{ name: user?.name, picture: user?.picture }}
      />
      {userData.data && user?.id && (
        <ProfileDetails userId={user.id} initialUserData={userData.data} />
      )}
    </div>
  );
}

export default page;
