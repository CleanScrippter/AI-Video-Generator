const express = require('express');
const { supabase } = require('../services/supabase.service');
const { generateVideoBuffer } = require('../services/ltx.service');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/', authMiddleware, async (req, res) => {
    console.log(`[VIDEO API] Hit received for new video generation from user: ${req.user.id}`);
    try {
        const { avatar_id, script } = req.body;
        console.log(`[VIDEO API] payload - Avatar: ${avatar_id}, Script length: ${script ? script.length : 0}`);
        const userId = req.user.id;

        if (!avatar_id || !script) {
            return res.status(400).json({ message: 'Avatar ID and Script are required.' });
        }

        // 1. Fetch the corresponding avatar image URL
        const { data: avatar, error: avatarError } = await supabase
            .from('Avatars')
            .select('image_url')
            .eq('id', avatar_id)
            .single();

        if (avatarError || !avatar) {
            return res.status(404).json({ message: 'Avatar not found.' });
        }

        // 2. Create the Video record in Processing state
        const { data: videoRecord, error: insertError } = await supabase
            .from('Videos')
            .insert([{
                user_id: userId,
                avatar_id: avatar_id,
                script: script,
                status: 'processing',
                video_url: null,
                job_id: `job-${Date.now()}`
            }])
            .select()
            .single();

        if (insertError) {
            console.error('Database insert error:', insertError);
            return res.status(500).json({ message: 'Error saving video record.' });
        }

        // 3. Initiate Background Generation
        (async () => {
            try {
                console.log(`Starting background LTX job for video ${videoRecord.id}`);
                // Call LTX API
                const videoBuffer = await generateVideoBuffer(avatar.image_url, script);

                // Upload result MP4 to Supabase Storage
                const fileName = `user-${userId}/video-${Date.now()}.mp4`;
                const { error: uploadError } = await supabase.storage
                    .from('videos')
                    .upload(fileName, videoBuffer, {
                        contentType: 'video/mp4',
                        upsert: false
                    });

                if (uploadError) {
                    console.error("Failed to upload video to storage", uploadError);
                    await supabase.from('Videos').update({ status: 'failed' }).eq('id', videoRecord.id);
                    return;
                }

                // Retrieve public URL
                const { data: publicUrlData } = supabase.storage.from('videos').getPublicUrl(fileName);
                const finalUrl = publicUrlData.publicUrl;

                // Update Database
                await supabase
                    .from('Videos')
                    .update({ status: 'completed', video_url: finalUrl })
                    .eq('id', videoRecord.id);

                console.log(`Job ${videoRecord.id} successfully completed.`);

            } catch (bgError) {
                console.error(`Background worker failed for video ${videoRecord.id}:`, bgError);
                await supabase.from('Videos').update({ status: 'failed' }).eq('id', videoRecord.id);
            }
        })();

        // 4. Return accepted response to UI immediately
        res.status(202).json(videoRecord);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to initiate video generation.' });
    }
});

router.get('/:id/status', authMiddleware, async (req, res) => {
    try {
        const videoId = req.params.id;
        const { data: video, error } = await supabase
            .from('Videos')
            .select('status, video_url')
            .eq('id', videoId)
            .single();

        if (error || !video) {
            return res.status(404).json({ message: 'Video job not found.' });
        }

        res.json(video);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/', authMiddleware, async (req, res) => {
    try {
        const { data: videos, error } = await supabase
            .from('Videos')
            .select('*')
            .eq('user_id', req.user.id)
            .order('created_at', { ascending: false });

        if (error) {
            return res.status(500).json({ message: 'Failed to fetch videos.' });
        }
        res.json(videos);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const videoId = req.params.id;
        
        // 1. Get video
        const { data: video, error: fetchError } = await supabase
            .from('Videos')
            .select('*')
            .eq('id', videoId)
            .eq('user_id', req.user.id)
            .single();

        if (fetchError || !video) {
            return res.status(404).json({ message: 'Video not found' });
        }

        // 2. Delete file from storage if it exists (e.g. user-xxx/video-xyz.mp4)
        if (video.video_url) {
            const urlParts = video.video_url.split('/videos/');
            if (urlParts.length > 1) {
                const fileName = urlParts[1];
                await supabase.storage.from('videos').remove([fileName]);
            }
        }

        // 3. Delete from DB
        const { error: deleteError } = await supabase
            .from('Videos')
            .delete()
            .eq('id', videoId);

        if (deleteError) {
            return res.status(500).json({ message: 'Error deleting video from database' });
        }

        res.json({ message: 'Video deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
