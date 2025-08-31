interface IGetACcessToken {
  client_id: string;
  client_secret: string;
  refresh_token: string;
}
export const getAccessToken = async ({
  client_id,
  client_secret,
  refresh_token,
}: IGetACcessToken) => {
  const params = new URLSearchParams();
  params.append("grant_type", "refresh_token");
  params.append("refresh_token", refresh_token);

  const authOptions: RequestInit = {
    method: "POST",
    headers: {
      Authorization:
        "Basic " +
        Buffer.from(client_id + ":" + client_secret).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  };

  const response = await fetch(
    "https://accounts.spotify.com/api/token",
    authOptions
  );
  const data = await response.json();

  if (data.error) {
    throw new Error("Error refreshing access token: " + data.error_description);
  }

  return data.access_token;
};
