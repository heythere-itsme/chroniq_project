import { createClient } from "../supabase/client";
import { toast } from "sonner";

export const deleteAcc = async ({ data }: { data: { id: string } }) => {
  if (!data?.id) {
    toast.error("Missing user ID");
    return;
  }

  const supabaseClient = createClient();

  // Call the delete_user edge function with the real user ID
  const { data: invokeData, error } = await supabaseClient.functions.invoke(
    "delete_user",
    {
      body: { user_id: data.id },
    }
  );

  if (error) {
    console.error("Error deleting user:", error);
    toast.error("Failed to delete account.");
  } else {
    console.log("User deleted:", invokeData);
    toast.success("Account deleted.");
  }
};
