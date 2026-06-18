// 1. Paste your real credentials here from Supabase Settings -> API
const SUPABASE_URL = "https://iejhqsptspowjceevbem.supabase.co"; 
const SUPABASE_KEY = "sb_publishable_bK1opVebL8mV0OZOyPCr8w_bYD27d2P"; 



document.getElementById('generateBtn').addEventListener('click', async () => {
    const urlInput = document.getElementById('urlInput').value.trim();
    
    if (!urlInput) {
        alert("Please paste a link first!");
        return;
    }

    const btn = document.getElementById('generateBtn');
    btn.innerText = "Loading Preview...";
    btn.disabled = true;

    let formattedUrl = urlInput;
    if (!/^https?:\/\//i.test(formattedUrl)) {
        formattedUrl = 'https://' + formattedUrl;
    }

    const apiUrl = `https://api.microlink.io?url=${encodeURIComponent(formattedUrl)}`;

    try {
        const response = await fetch(apiUrl);
        const data = await response.json();

        if (data.status === 'success') {
            const card = document.getElementById('previewLink');
            const img = document.getElementById('previewImg');
            const title = document.getElementById('previewTitle');
            const desc = document.getElementById('previewDesc');

            // Set up a clean data object that matches our Supabase table columns
            const previewData = {
                url: formattedUrl,
                title: data.data.title || 'No Title Available',
                description: data.data.description || 'No description available.'
            };

            let finalImageUrl = data.data.image?.url;

            if (formattedUrl.includes('youtu.be') || formattedUrl.includes('youtube.com')) {
                const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
                const match = formattedUrl.match(regExp);
                
                if (match && match[2].length === 11) {
                    const videoId = match[2];
                    finalImageUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
                }
            }

            if (!finalImageUrl || finalImageUrl.includes('No image found')) {
                finalImageUrl = 'https://via.placeholder.com/400x200?text=No+Preview+Available';
            }

            // Assign the final verified image url to our object
            previewData.image_url = finalImageUrl;

            // Render visually on your screen immediately
            card.href = previewData.url; 
            title.innerText = previewData.title;
            desc.innerText = previewData.description;
            img.src = previewData.image_url;
            card.style.display = 'block';

            // 2. CONNECT TO DATABASE: Send this data straight to your Supabase table
            console.log("Sending data to Supabase...");
            const dbResponse = await fetch(`${SUPABASE_URL}/rest/v1/link_previews`, {
                method: 'POST',
                headers: {
                    'apikey': SUPABASE_KEY,
                    'Authorization': `Bearer ${SUPABASE_KEY}`,
                    'Content-Type': 'application/json',
                    'Prefer': 'resolution=merge-duplicates' // If the URL already exists, it will seamlessly overwrite it instead of failing
                },
                body: JSON.stringify(previewData)
            });

            if (dbResponse.ok) {
                console.log("SUCCESS! Data saved to your cloud database.");
            } else {
                console.warn("API hit but data rejected. Check table column names.");
            }

        } else {
            alert("Could not pull preview data for this specific link.");
        }
    } catch (error) {
        console.error("Error creating preview:", error);
        alert("An error occurred while fetching the link details.");
    } finally {
        btn.innerText = "Generate Preview";
        btn.disabled = false;
    }
});
