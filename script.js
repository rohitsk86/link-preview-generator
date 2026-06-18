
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


            card.href = formattedUrl; // 
            title.innerText = data.data.title || 'No Title Available';
            desc.innerText = data.data.description || 'No description available.';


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


            img.src = finalImageUrl;
            

            card.style.display = 'block';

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
