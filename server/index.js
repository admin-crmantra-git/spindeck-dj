const express = require('express');
const cors = require('cors');
const ytdl = require('@distube/ytdl-core');
const ytSearch = require('yt-search');
const path = require('path');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Search Endpoint
app.get('/search', async (req, res) => {
    try {
        const query = req.query.q;
        if (!query) return res.status(400).json({ error: 'Query parameter "q" is required' });

        console.log(`Searching for: ${query}`);
        const result = await ytSearch(query);

        // Format results for frontend
        const tracks = result.videos.slice(0, 10).map(video => ({
            id: video.videoId,
            title: video.title,
            artist: video.author.name,
            duration: video.seconds,
            thumbnail: video.thumbnail,
            url: video.url
        }));

        res.json(tracks);
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ error: 'Failed to search YouTube' });
    }
});

// Stream Endpoint
app.get('/stream', async (req, res) => {
    try {
        const videoUrl = req.query.url;
        if (!videoUrl) return res.status(400).json({ error: 'Query parameter "url" is required' });

        if (!ytdl.validateURL(videoUrl)) {
            return res.status(400).json({ error: 'Invalid YouTube URL' });
        }

        console.log(`Streaming: ${videoUrl}`);

        // Get video info with specific agent request options to avoid 403
        // Note: In production, cookies are often required for stable streaming.
        const agentOptions = {
            requestOptions: {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                }
            }
        };

        const info = await ytdl.getInfo(videoUrl, agentOptions);

        // Filter for audio formats
        const format = ytdl.chooseFormat(info.formats, {
            quality: 'highestaudio',
            filter: 'audioonly'
        });

        if (!format) {
            console.error('No audio format found for:', videoUrl);
            return res.status(404).json({ error: 'No audio format found' });
        }

        console.log(`Format found: ${format.container} - ${format.audioBitrate}kbps`);

        // Pipe audio stream to response
        res.header('Content-Type', 'audio/mpeg');

        ytdl(videoUrl, {
            format: format,
            highWaterMark: 1 << 25,
            dlChunkSize: 0
        })
            .on('error', (err) => {
                console.error('YTDL Stream Error:', err);
                if (!res.headersSent) {
                    res.status(500).send('Stream error: ' + err.message);
                }
            })
            .pipe(res);

    } catch (error) {
        console.error('Stream Setup Error:', error.message);
        // Common YTDL errors
        if (error.message.includes('403')) {
            return res.status(403).json({ error: 'YouTube refused the connection (403). Server IP might be blocked.' });
        }
        res.status(500).json({ error: 'Failed to stream audio: ' + error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Proxy server running on http://localhost:${PORT}`);
});
