# Put Mentora online

`render.yaml` runs the whole app as one free [Render](https://render.com) service. The data lives in a free [MongoDB Atlas](https://www.mongodb.com/quickstart/free-atlas-cluster) database.

1. In Atlas, create a free cluster and a database user. Under network access, allow `0.0.0.0/0`, because a free Render service has no fixed address. The database password is then the only lock, so use a long generated one.
2. Copy the connection string from **Connect > Drivers**. Put the password in it and add the database name before the `?`, like this: `mongodb+srv://USER:PASSWORD@HOST/mentora?retryWrites=true`.
3. In Render, choose **New > Blueprint** and pick this repository. Paste the connection string as `MONGO_URI`. The AI keys are optional: each AI feature stays unavailable until its key is set.
4. Open the `onrender.com` address that Render shows, and sign up.

Enter secrets only in Render. Never commit them.

A free service sleeps after 15 minutes without visitors, and the next visit takes about a minute to wake it.
