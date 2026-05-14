import { useState } from "react";
import { Close } from "@mui/icons-material";
import {
  Grid,
  Button,
  Select,
  Divider,
  MenuItem,
  Snackbar,
  Container,
  TextField,
  IconButton,
  Typography,
  InputLabel,
  FormControl,
} from "@mui/material";

export const App = () => {
  const [type, setType] = useState("");
  const [name, setName] = useState("");
  const [success, setSuccess] = useState(false);

  const [audioUrl, setAudioUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const [audioKey, setAudioKey] = useState("");
  const [imageKey, setImageKey] = useState("");

  const [audioFile, setAudioFile] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    await Promise.all([uploadFileToS3("audio"), uploadFileToS3("image")]);

    await postRequest({
      url: "https://backend.scoobies.ai/account/audio/add-audio",
      data: { name, type, content: audioKey, image: imageKey },
    });

    setSuccess(true);
  };

  const handleFileSelect = async (e, fileType) => {
    const file = e.target.files[0];

    const fileMap = {
      audio: [setAudioFile, setAudioKey, setAudioUrl, "mp3"],
      image: [setImageFile, setImageKey, setImageUrl, "png"],
    };

    const [setFile, setKey, setUrl, type] = fileMap[fileType];

    setFile(file);

    try {
      const { key, url } = await postRequest({
        url: "https://backend.scoobies.ai/account/audio/upload-url",
        data: { type, folder: `toy-${fileType}` },
      });

      setKey(key);
      setUrl(url);
    } catch (err) {
      console.error(err);
    }
  };

  const uploadFileToS3 = async (fileType) => {
    if (fileType === "audio") {
      await fetch(audioUrl, { method: "PUT", body: audioFile });
    } else if (fileType === "image") {
      await fetch(imageUrl, { method: "PUT", body: imageFile });
    }
  };

  return (
    <Container sx={{ my: 5 }}>
      <Typography variant="h2" sx={{ textAlign: "center", fontWeight: "bold" }}>
        Upload Audio
      </Typography>
      <Typography
        variant="h5"
        sx={{ textAlign: "center", letterSpacing: 8, my: 2 }}
      >
        SCOOBIES AI
      </Typography>
      <br />
      <Divider />
      <br />
      <br />
      <form onSubmit={handleSubmit}>
        <Grid container spacing={5}>
          <Grid size={{ md: 6 }}>
            <FormControl fullWidth required>
              <InputLabel>Select Type</InputLabel>
              <Select
                label="Select Type"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <MenuItem value="rhymes">Rhymes</MenuItem>
                <MenuItem value="stories">Stories</MenuItem>
                <MenuItem value="bedtime">Bedtime Stories</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ md: 6 }}>
            <TextField
              value={name}
              label="Name"
              placeholder="Enter Name"
              onChange={(e) => setName(e.target.value)}
              fullWidth
              required
            />
          </Grid>
          <Grid
            size={{ md: 6 }}
            sx={{ border: 1, p: 2, borderColor: "gray", borderRadius: 2 }}
          >
            <Typography variant="h6">Upload Audio File</Typography>
            <br />
            <input
              type="file"
              accept="audio/mpeg"
              onChange={(e) => handleFileSelect(e, "audio")}
              required
            />
          </Grid>
          <Grid
            size={{ md: 6 }}
            sx={{ border: 1, p: 2, borderColor: "gray", borderRadius: 2 }}
          >
            <Typography variant="h6">Upload Image File</Typography>
            <br />
            <input
              type="file"
              accept="image/png"
              onChange={(e) => handleFileSelect(e, "image")}
              required
            />
          </Grid>
        </Grid>
        <br />
        <br />
        <Button variant="contained" color="primary" type="submit" fullWidth>
          Submit Files
        </Button>
      </form>
      <Snackbar
        open={success}
        autoHideDuration={3000}
        onClose={() => setSuccess(false)}
        message="File uploaded successfully!"
        action={
          <IconButton color="inherit" onClick={() => setSuccess(false)}>
            <Close />
          </IconButton>
        }
      />
    </Container>
  );
};

const postRequest = async ({ url, data }) => {
  const res = await fetch(url, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
      account: "iZnfZHVLwN8XvFKKuq56UvNdDbX83rhq",
    },
  });

  return res.json();
};
