import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import express from 'express';
import verifyToken from '../../middleware/auth.js';
const router = express.Router();

router.post("/", verifyToken, async (req, res) => {
    const {key} = req.body;
    if(!key) return res.status(404).json({error: "no key found"});
    try{ 
        const r2 = new S3Client({
            region: "auto",
            endpoint: `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com/${process.env.BUCKET_NAME}`,
            credentials: {
                accessKeyId: process.env.R2_ACCESS_KEY_ID,
                secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
                },
            });
        const command = new GetObjectCommand({
            Bucket: process.env.BUCKET_NAME,
            Key: key,
        });
        const url = await getSignedUrl(r2, command, { expiresIn: 3600 });
        return res.status(200).json({
            url: url
        });
    }catch(e){
        console.error(e);
        return res.status(500).json({error: "server error"});
    }
});
export default router;