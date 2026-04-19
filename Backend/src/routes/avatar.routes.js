const express = require('express');
const { supabase } = require('../services/supabase.service');
const { generateAvatarTextToImage } = require('../services/openai.service');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

// Generate Avatar using Text-to-Image
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { description, ethnicity, gender, style } = req.body;
        const userId = req.user.id;

        if (!description || !ethnicity || !gender || !style) {
            return res.status(400).json({ message: 'Description, ethnicity, gender, and style are all required.' });
        }

        // 1. Generate avatar with OpenAI 
        const generatedAvatarUrl = await generateAvatarTextToImage(description, ethnicity, gender, style);

        // 2. Fetch the generated image from OpenAI URL
        const imageResponse = await fetch(generatedAvatarUrl);
        const arrayBuffer = await imageResponse.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // 3. Upload the result to Supabase Storage
        const fileName = `user-${userId}/${Date.now()}.png`;

        const { data: storageData, error: uploadError } = await supabase.storage
            .from('avatars')
            .upload(fileName, buffer, {
                contentType: 'image/png',
                upsert: false
            });

        if (uploadError) {
            console.error('Supabase storage error:', uploadError);
            return res.status(500).json({ message: 'Error uploading avatar to storage.' });
        }

        // Get Public URL
        const { data: publicUrlData } = supabase.storage.from('avatars').getPublicUrl(fileName);
        const finalUrl = publicUrlData.publicUrl;

        // 4. Save to database with attributes attached
        const { data: avatar, error } = await supabase
            .from('Avatars')
            .insert([{ 
                user_id: userId, 
                image_url: finalUrl, 
                avatar_data: { description, ethnicity, gender, style } 
            }])
            .select()
            .single();

        if (error) {
            console.error('Database insert error:', error);
            return res.status(500).json({ message: 'Error saving avatar mapping.' });
        }

        res.status(201).json(avatar);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to generate avatar.' });
    }
});

router.get('/', authMiddleware, async (req, res) => {
    try {
        const { data: avatars, error } = await supabase
            .from('Avatars')
            .select('*')
            .eq('user_id', req.user.id)
            .order('created_at', { ascending: false });

        if (error) {
            return res.status(500).json({ message: 'Failed to fetch avatars.' });
        }
        res.json(avatars);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const avatarId = req.params.id;
        
        // 1. Get avatar to find image_url to extract filename
        const { data: avatar, error: fetchError } = await supabase
            .from('Avatars')
            .select('*')
            .eq('id', avatarId)
            .eq('user_id', req.user.id)
            .single();

        if (fetchError || !avatar) {
            return res.status(404).json({ message: 'Avatar not found' });
        }

        // 2. Extract filename from public URL (last part of URL e.g. user-xxx/123.png)
        const urlParts = avatar.image_url.split('/avatars/');
        if (urlParts.length > 1) {
            const fileName = urlParts[1];
            await supabase.storage.from('avatars').remove([fileName]);
        }

        // 3. Delete from DB
        const { error: deleteError } = await supabase
            .from('Avatars')
            .delete()
            .eq('id', avatarId);

        if (deleteError) {
            return res.status(500).json({ message: 'Error deleting avatar from database' });
        }

        res.json({ message: 'Avatar deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
