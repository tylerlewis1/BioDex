import express from 'express';
import {db} from '../../db/connector.js';
import verifyToken from '../../middleware/auth.js';
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import crypto from "crypto";
const router = express.Router();

router.post('/', verifyToken, async (req, res) => {
    let {species_id, noteBody, time, image_key, lat, lon} = req.body;
    const user = req.user.userId;
    if(!user || !species_id || !time){
        return res.status(404).json({error: "Invalid input"});
    }
    if(!lat || !lon){
        lat = null;
        lon = null;
    }
    try{
         const noteQuery = `
            INSERT INTO public.note (note_body, species_id) VALUES ($1, $2) RETURNING note_id;
        `;
        const imageQuery = `
            INSERT INTO public.image (image_key, species_id) VALUES ($1, $2) RETURNING image_id;
        `;
        const sightingQuery = `
            INSERT INTO public.sighting (location, time, created_by, species_id, note, image) VALUES (ROW($1, $2)::gps_coordinate, $3, $4, $5, $6, $7)    
        `;
        await db.transaction(async (client) => {
            let imageId = null
            let noteId = null;
            if(image_key){
                const imageRes = await client.query(imageQuery, [image_key, species_id]);
                imageId = imageRes.rows[0].image_id;
            }
            if(noteBody){
                const noteRes = await client.query(noteQuery, [noteBody, species_id]);
                noteId = noteRes.rows[0].note_id;
            }
            await client.query(sightingQuery, [lat, lon, time, user, species_id, noteId, imageId]);
        });
        return res.status(200).json({success: true})
    } catch (error) {
        console.error(error);
        return res.status(500).json({error: "there was a server error"});
    }
})
router.post('/uploadurl', verifyToken, async (req, res) => {
    const {species_id} = req.body;
    if(!species_id) return res.status(404).json({error: "no species_id specified"});
    try{
        const uniqueId = crypto.randomUUID();
        const key = `species/${species_id}/${req.user.userId}-${uniqueId}.jpeg`;
        const r2 = new S3Client({
            region: "auto",
            endpoint: `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com/${process.env.BUCKET_NAME}`,
            credentials: {
                accessKeyId: process.env.R2_ACCESS_KEY_ID,
                secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
            },
        });

        const r2command = new PutObjectCommand({
            Bucket: process.env.BUCKET_NAME,
            Key: key,
            ContentType: ".png",
        });
        const uploadUrl = await getSignedUrl(r2, r2command, { expiresIn: 360 });
        return res.status(200).json({
            uploadUrl,
            key,
        });
    }catch(e){
        res.status(500).json({error: "r2 url creation error"});
        console.log(e);
    }
});

    

export default router;