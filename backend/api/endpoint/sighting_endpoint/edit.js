import express from 'express';
import { db } from '../../db/connector.js';
import verifyToken from '../../middleware/auth.js';
import { S3Client, DeleteObjectCommand } from "@aws-sdk/client-s3";

const router = express.Router();
    const r2 = new S3Client({
        region: "auto",
        endpoint: `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com/${process.env.BUCKET_NAME}`,
        credentials: {
            accessKeyId: process.env.R2_ACCESS_KEY_ID,
            secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
        },
    });
router.post('/update-note', verifyToken, async (req, res) => {
    const { id, note_body } = req.body;
    if(!id || !note_body){
        return res.status(404).json({ error: "No ID or no note_body provided."});
    }
    const userCheckSql = `
      SELECT s.note, s.species_id
      FROM sighting s LEFT JOIN note n 
      ON n.note_id = s.note
      WHERE s.sighting_id = $1 AND s.created_by = $2
    `;
    const updateSql = `
        UPDATE note
            SET note_body = $1
            WHERE note_id = $2;
    `;
    const createNoteSQL = `
        INSERT INTO public.note (note_body, species_id) VALUES ($1, $2) RETURNING note_id;
    `;
    const addNoteToSighgting = `
        UPDATE sighting
            SET note = $1 
            WHERE sighting_id = $2;
    `;
    try{
        await db.transaction(async (client) => {
            const userCheck = await client.query(userCheckSql, [id, req.user.userId]);
            if (userCheck.rowCount === 0) {
                const err = new Error("You do not own this sighting.");
                err.status = 401;
                throw err;
            }
            if(userCheck.rows[0].note == null){
                const note = await client.query(createNoteSQL, [note_body, userCheck.rows[0].species_id]);
                await client.query(addNoteToSighgting, [note.rows[0].note_id, id]);
            } else {
                await client.query(updateSql, [note_body, userCheck.rows[0].note]);
            }
        });
        return res.status(200).json({ success: true });
    } catch(e) {
        console.error(e);
        if(e.status == 401){
            return res.status(e.status).json({ error: e.message });
        }
            return res.status(500).json({ error: "server error" });
        }
    });

router.post('/remove', verifyToken, async (req, res) => {
  const { id } = req.body;
  if (!id || !req.user?.userId) {
    return res.status(404).json({ error: "no id specified" });
  }
  try {
    const userCheckSql = `
      SELECT s.note, s.image, i.image_key
      FROM sighting s
      LEFT JOIN image i ON s.image = i.image_id
      WHERE s.sighting_id = $1 AND s.created_by = $2
    `;
    const delSightingSql = `DELETE FROM sighting WHERE sighting_id = $1`;
    const delNoteSql = `DELETE FROM note WHERE note_id = $1`;
    const delImageSql = `DELETE FROM image WHERE image_id = $1`;
    let imageKey = null;

    await db.transaction(async (client) => {
      const userCheck = await client.query(userCheckSql, [id, req.user.userId]);
      if (userCheck.rowCount === 0) {
        const err = new Error("You do not own this sighting.");
        err.status = 401;
        throw err;
      }
      const row = userCheck.rows[0];
      imageKey = row.image_key;
      await client.query(delSightingSql, [id]);
      if (row.note != null) {
        await client.query(delNoteSql, [row.note]);
      }
      if (row.image != null) {
        await client.query(delImageSql, [row.image]);
      }
    });
    if (imageKey) {
      await deleteFromR2(imageKey);
    }
    return res.status(200).json({ success: true });
  } catch (e) {
    console.error(e);
    if(e.status == 401){
        return res.status(e.status).json({ error: e.message });
    }
    return res.status(500).json({ error: "server error" });
  }
});

async function deleteFromR2(imageKey) {
  await r2.send(
    new DeleteObjectCommand({
      Bucket: process.env.BUCKET_NAME,
      Key: imageKey,
    })
  );
}

export default router;