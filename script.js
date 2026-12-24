// ==========================================
// OUR LITTLE PARIS 🐞
// ==========================================

// WHOLE WEBSITE PASSWORD
const SECRET_PASSWORD = "24611";

let boxOpened = false;
let currentUser = null;
let currentUserId = null;


// ==========================================
// MIRACULOUS BOX ENTRANCE
// ==========================================

function openBox() {
    if (boxOpened) return;

    boxOpened = true;

    document.getElementById("boxScene")
        .classList.add("open");

    document.getElementById("boxHint")
        .textContent = "A secret awaits you...";

    setTimeout(() => {
        document.getElementById("passwordPanel")
            .classList.add("reveal");

        document.getElementById("boxHint")
            .textContent = "The Miraculous Box has opened.";

        document.getElementById("password").focus();
    }, 1000);
}


function enterWebsite() {
    const enteredPassword =
        document.getElementById("password").value;

    if (enteredPassword === SECRET_PASSWORD) {

        document.getElementById("entrance")
            .classList.add("hidden");

        document.getElementById("website")
            .classList.remove("hidden");

        showPage("home");

    } else {

        document.getElementById("error")
            .textContent =
            "That's not the right password. Try again!";
    }
}


// ==========================================
// PAGE NAVIGATION
// ==========================================

function showPage(pageName) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.getElementById(pageName)
        .classList.add("active");

    if (pageName === "letters") {
        checkLetterSession();
    }
}


// ==========================================
// LETTER ACCOUNT SETUP
// ==========================================

const LETTER_ACCOUNTS = [
    {
        id: "37abad4c-061f-45bf-a53f-a942714511f9",
        name: "Kaddu"
    },
    {
        id: "d81491fd-a52e-4c89-8428-a1c024036db5",
        name: "Yupipi"
    }
];

const LETTERS_TABLE = "letters";


// ==========================================
// LETTER LOGIN
// ==========================================

async function loginToLetters() {

    const email =
        document.getElementById("letterEmail").value.trim();

    const password =
        document.getElementById("letterPassword").value;

    const errorBox =
        document.getElementById("letterLoginError");

    errorBox.textContent = "Opening your letter box...";

    const { data, error } =
        await window.supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });

    if (error) {
        errorBox.textContent =
            "Login failed: " + error.message;
        return;
    }

    currentUser = data.user;
    currentUserId = data.user.id;

    errorBox.textContent = "";

    await showLetterInbox();
}


// ==========================================
// CHECK EXISTING LOGIN
// ==========================================

async function checkLetterSession() {

    const { data, error } =
        await window.supabaseClient.auth.getSession();

    if (error || !data.session) {
        showLetterLogin();
        return;
    }

    currentUser = data.session.user;
    currentUserId = currentUser.id;

    await showLetterInbox();
}


// ==========================================
// SHOW LOGIN PANEL
// ==========================================

function showLetterLogin() {

    document.getElementById("letterLoginPanel")
        .classList.remove("hidden");

    document.getElementById("letterInbox")
        .classList.add("hidden");

    document.getElementById("letterComposePanel")
        .classList.add("hidden");

    document.getElementById("letterReader")
        .classList.add("hidden");
}


// ==========================================
// SHOW INBOX
// ==========================================

async function showLetterInbox() {

    document.getElementById("letterLoginPanel")
        .classList.add("hidden");

    document.getElementById("letterInbox")
        .classList.remove("hidden");

    document.getElementById("letterComposePanel")
        .classList.add("hidden");

    document.getElementById("letterReader")
        .classList.add("hidden");

    const account = LETTER_ACCOUNTS.find(
        person => person.id === currentUserId
    );

    document.getElementById("letterSignedInAs")
        .textContent = account
            ? "Signed in as " + account.name
            : "Signed in successfully";

    prepareRecipientList();

    await loadLetters();
}


// ==========================================
// RECIPIENT DROPDOWN
// ==========================================

function prepareRecipientList() {

    const dropdown =
        document.getElementById("letterRecipient");

    dropdown.innerHTML =
        '<option value="">Choose who to send it to</option>';

    LETTER_ACCOUNTS.forEach(person => {

        if (
            person.id !== currentUserId &&
            !person.id.startsWith("PASTE_") &&
            !person.id.startsWith("YOUR_EXISTING_")
        ) {
            const option = document.createElement("option");

            option.value = person.id;
            option.textContent = person.name;

            dropdown.appendChild(option);
        }
    });
}


// ==========================================
// LOAD LETTERS FROM SUPABASE
// ==========================================

async function loadLetters() {

    const list = document.getElementById("letterList");
    const message = document.getElementById("letterInboxMessage");

    list.innerHTML = "";
    message.textContent = "Loading letters...";

    const { data, error } = await window.supabaseClient
        .from(LETTERS_TABLE)
        .select("*")
        .or(
            `sender_id.eq.${currentUserId},recipient_id.eq.${currentUserId}`
        )
        .order("created_at", { ascending: false });

    if (error) {
        message.textContent =
            "Couldn't load letters: " + error.message;
        return;
    }

    message.textContent = "";

    if (!data || data.length === 0) {
        message.textContent =
            "No letters yet. Someone should write the first one! 💌";
        return;
    }

    data.forEach(letter => {

        const card = document.createElement("div");
        card.className = "letter-item";
        card.dataset.letterId = String(letter.id);

        const sender = document.createElement("h3");

        const senderAccount = LETTER_ACCOUNTS.find(
            person => person.id === letter.sender_id
        );

        sender.textContent = "From: " + (
            senderAccount ? senderAccount.name : letter.sender_name
        );

        const subject = document.createElement("p");
        subject.textContent = letter.subject;

        const date = document.createElement("small");
        date.textContent =
            new Date(letter.created_at).toLocaleString();

        // CHECK WHETHER THIS LETTER IS UNREAD

        const readBy = Array.isArray(letter.read_by)
            ? letter.read_by
            : [];

        const isUnread =
            letter.recipient_id === currentUserId &&
            !readBy.includes(currentUserId);

        if (isUnread) {
            const newBadge = document.createElement("span");
            newBadge.className = "unread-indicator";
            newBadge.textContent = "Freshly sealed for cutie :p";
            card.appendChild(newBadge);
        }

        // OPEN BUTTON

        const openButton = document.createElement("button");
        openButton.textContent = "Open letter 💌";
        openButton.type = "button";

        openButton.addEventListener("click", () => {
            openLetter(letter);
        });

        // DELETE BUTTON

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete 🗑️";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", () => {
            deleteLetter(letter.id);
        });

        card.appendChild(sender);
        card.appendChild(subject);
        card.appendChild(date);
        card.appendChild(openButton);
        card.appendChild(deleteButton);

        list.appendChild(card);
    });
}


// ==========================================
// OPEN A LETTER
// ==========================================

async function openLetter(letter) {

    // MARK AS READ FOR THE RECIPIENT

    const readBy = Array.isArray(letter.read_by)
        ? [...letter.read_by]
        : [];

    const isRecipient =
        letter.recipient_id === currentUserId;

    const hasAlreadyRead =
        readBy.includes(currentUserId);

    if (isRecipient && !hasAlreadyRead) {

        readBy.push(currentUserId);

        const { error } = await window.supabaseClient
            .from(LETTERS_TABLE)
            .update({ read_by: readBy })
            .eq("id", letter.id)
            .eq("recipient_id", currentUserId);

        if (error) {

            console.error("Read status error:", error.message);

            alert(
                "Couldn't update the read status: " + error.message
            );

        } else {

            letter.read_by = readBy;

            const letterCard = document.querySelector(
                `.letter-item[data-letter-id="${letter.id}"]`
            );

            if (letterCard) {
                const badge =
                    letterCard.querySelector(".unread-indicator");

                if (badge) badge.remove();
            }
        }
    }

    // SHOW THE LETTER

    document.getElementById("letterInbox")
        .classList.add("hidden");

    document.getElementById("letterComposePanel")
        .classList.add("hidden");

    document.getElementById("letterReader")
        .classList.remove("hidden");

    const senderAccount = LETTER_ACCOUNTS.find(
        person => person.id === letter.sender_id
    );

    document.getElementById("openedLetterFrom")
        .textContent = "From: " + (
            senderAccount ? senderAccount.name : letter.sender_name
        );

    document.getElementById("openedLetterSubject")
        .textContent = letter.subject;

    document.getElementById("openedLetterDate")
        .textContent =
        new Date(letter.created_at).toLocaleString();

    document.getElementById("openedLetterBody")
        .textContent = letter.body;
}


// ==========================================
// WRITE A LETTER
// ==========================================

function showComposeForm() {

    document.getElementById("letterInbox")
        .classList.add("hidden");

    document.getElementById("letterReader")
        .classList.add("hidden");

    document.getElementById("letterComposePanel")
        .classList.remove("hidden");

    document.getElementById("letterComposeMessage")
        .textContent = "";
}


function hideComposeForm() {

    document.getElementById("letterComposePanel")
        .classList.add("hidden");

    document.getElementById("letterInbox")
        .classList.remove("hidden");
}


// ==========================================
// SEND A LETTER
// ==========================================

async function sendLetter() {

    const recipientId =
        document.getElementById("letterRecipient").value;

    const subject =
        document.getElementById("letterSubject").value.trim();

    const body =
        document.getElementById("letterBody").value.trim();

    const message =
        document.getElementById("letterComposeMessage");

    const sender = LETTER_ACCOUNTS.find(
        person => person.id === currentUserId
    );

    const recipient = LETTER_ACCOUNTS.find(
        person => person.id === recipientId
    );

    if (!sender || !recipient) {
        message.textContent =
            "The two accounts haven't been configured yet.";
        return;
    }

    if (!subject || !body) {
        message.textContent =
            "Please fill in the subject and letter.";
        return;
    }

    message.textContent = "Sending your letter...";

    const { error } = await window.supabaseClient
        .from(LETTERS_TABLE)
        .insert({
            sender_id: currentUserId,
            recipient_id: recipientId,
            sender_name: sender.name,
            recipient_name: recipient.name,
            subject: subject,
            body: body
        });

    if (error) {
        message.textContent =
            "Couldn't send letter: " + error.message;
        return;
    }

    document.getElementById("letterSubject").value = "";
    document.getElementById("letterBody").value = "";

    message.textContent = "Letter sent! 💌";

    await loadLetters();

    setTimeout(() => {
        hideComposeForm();
    }, 1200);
}


// ==========================================
// BACK TO INBOX
// ==========================================

async function backToInbox() {

    document.getElementById("letterReader")
        .classList.add("hidden");

    document.getElementById("letterInbox")
        .classList.remove("hidden");

    await loadLetters();
}


// ==========================================
// LOG OUT OF LETTERS
// ==========================================

async function logoutLetters() {

    const { error } =
        await window.supabaseClient.auth.signOut();

    if (error) {
        document.getElementById("letterInboxMessage")
            .textContent = error.message;
        return;
    }

    currentUser = null;
    currentUserId = null;

    document.getElementById("letterEmail").value = "";
    document.getElementById("letterPassword").value = "";

    showLetterLogin();
}


// ==========================================
// DELETE A LETTER
// ==========================================

async function deleteLetter(letterId) {

    const confirmed = confirm(
        "Are you sure you want to delete this letter? It will disappear for both Kaddu and Yupipi."
    );

    if (!confirmed) return;

    const { error } = await window.supabaseClient
        .from("letters")
        .delete()
        .eq("id", letterId);

    if (error) {
        alert("Couldn't delete the letter: " + error.message);
        return;
    }

    await loadLetters();
}
// ==========================================
// MEMORIEZ PHOTO LIGHTBOX 💗
// ==========================================

const photoLightbox = document.getElementById("photoLightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCaption = document.getElementById("lightboxCaption");
const closeLightbox = document.getElementById("closeLightbox");

// OPEN PHOTO
document.querySelectorAll(".photo-card img").forEach(photo => {

    photo.style.cursor = "zoom-in";

    photo.addEventListener("click", () => {

        lightboxImage.src = photo.src;
        lightboxImage.alt = photo.alt;

        const caption = photo.parentElement.querySelector("p");

        lightboxCaption.textContent = caption
            ? caption.textContent
            : "";

        photoLightbox.classList.add("active");

        document.body.style.overflow = "hidden";
    });

});

// CLOSE PHOTO
function closePhotoLightbox() {

    photoLightbox.classList.remove("active");

    document.body.style.overflow = "";

    lightboxImage.src = "";
}

// CLOSE BUTTON
closeLightbox.addEventListener("click", closePhotoLightbox);

// CLICK OUTSIDE PHOTO
photoLightbox.addEventListener("click", event => {

    if (event.target === photoLightbox) {
        closePhotoLightbox();
    }

});

// ESCAPE KEY
document.addEventListener("keydown", event => {

    if (event.key === "Escape" &&
        photoLightbox.classList.contains("active")) {

        closePhotoLightbox();

    }

});
// ==========================================
// MEMORIEZ PHOTO UPLOAD 💗
// ==========================================

const PHOTO_BUCKET = "memories";

const photoUploadInput =
    document.getElementById("photoUploadInput");

const photoUploadMessage =
    document.getElementById("photoUploadMessage");


// ==========================================
// LOAD UPLOADED PHOTOS
// ==========================================

async function loadUploadedPhotos() {
    const photoGrid = document.querySelector(".photo-grid");
    if (!photoGrid) return;

    photoGrid.querySelectorAll("[data-uploaded-photo]")
        .forEach(photo => photo.remove());

    const { data, error } = await window.supabaseClient
        .storage.from(PHOTO_BUCKET)
        .list("uploads", {
            limit: 100,
            sortBy: { column: "created_at", order: "asc" }
        });

    if (error) {
        console.error("Photo loading error:", error.message);
        return;
    }

    if (!data) return;

    data.forEach(file => {
        if (!file.name || file.name.startsWith(".")) return;

        const filePath = "uploads/" + file.name;

        const { data: publicData } = window.supabaseClient
            .storage.from(PHOTO_BUCKET)
            .getPublicUrl(filePath);

        let caption = file.name.replace(/\.[^/.]+$/, "");

        // New uploads: read the saved caption
        if (caption.includes("__")) {
            const parts = caption.split("__");

            try {
                caption = decodeURIComponent(
                    escape(atob(parts[1]))
                );
            } catch (error) {
                caption = parts[parts.length - 1];
            }
        } else {
            // Older uploads: make the filename readable
            caption = caption.replace(/^\d+-[a-z0-9]+-/i, "");
            caption = caption.replace(/[-_]/g, " ");
        }

        const card = document.createElement("div");
        card.className = "photo-card";
        card.dataset.uploadedPhoto = "true";
        card.dataset.filePath = filePath;

        const image = document.createElement("img");
        image.src = publicData.publicUrl;
        image.alt = caption;

        const captionElement = document.createElement("p");
        captionElement.textContent = caption;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-memory-button";
        deleteButton.textContent = "Delete photo 🗑️";
        deleteButton.type = "button";

        card.appendChild(image);
        card.appendChild(captionElement);
        card.appendChild(deleteButton);

        photoGrid.appendChild(card);
    });
}


// ==========================================
// UPLOAD PHOTOS WITH CUSTOM CAPTIONS
// ==========================================

if (photoUploadInput) {

    photoUploadInput.addEventListener("change", async () => {

        const files = Array.from(photoUploadInput.files);

        if (!files.length) return;

        const { data: sessionData } =
            await window.supabaseClient.auth.getSession();

        if (!sessionData.session) {

            photoUploadMessage.textContent =
                "Please sign in through Letterz first.";

            photoUploadInput.value = "";
            return;
        }

        const uploaderId = sessionData.session.user.id;

        const allowedAccount = LETTER_ACCOUNTS.some(
            person => person.id === uploaderId
        );

        if (!allowedAccount) {

            photoUploadMessage.textContent =
                "This account cannot upload memories.";

            photoUploadInput.value = "";
            return;
        }

        let uploadedCount = 0;

        for (const file of files) {

            if (!file.type.startsWith("image/")) continue;

            if (file.size > 8 * 1024 * 1024) {

                photoUploadMessage.textContent =
                    "A photo is too large. Maximum size is 8 MB.";

                continue;
            }

            // ASK FOR A CAPTION

            const caption = prompt(
                "What should we name this memory?",
                file.name.replace(/\.[^/.]+$/, "")
            );

            if (caption === null) continue;

            if (!caption.trim()) {

                photoUploadMessage.textContent =
                    "Please give your photo a name.";

                continue;
            }

            photoUploadMessage.textContent =
                "Uploading " + caption + "... 💗";

            const safeName = file.name.replace(
                /[^a-zA-Z0-9._-]/g,
                "_"
            );

            const encodedCaption = btoa(
                unescape(encodeURIComponent(caption.trim()))
            );

            const uniqueName =
                Date.now() +
                "-" +
                Math.random().toString(36).slice(2) +
                "__" +
                encodedCaption +
                "__" +
                safeName;

            const filePath = "uploads/" + uniqueName;

            const { error } = await window.supabaseClient
                .storage
                .from(PHOTO_BUCKET)
                .upload(filePath, file, {
                    cacheControl: "3600",
                    upsert: false,
                    contentType: file.type
                });

            if (error) {

                console.error(error.message);

                photoUploadMessage.textContent =
                    "Upload failed: " + error.message;

                photoUploadInput.value = "";
                return;
            }

            uploadedCount++;
        }

        photoUploadInput.value = "";

        await loadUploadedPhotos();

        photoUploadMessage.textContent =
            uploadedCount +
            (uploadedCount === 1
                ? " memory added! 💗"
                : " memories added! 💗");

    });

}


// ==========================================
// DELETE UPLOADED PHOTOS
// ==========================================

document.querySelector(".photo-grid")
    ?.addEventListener("click", async event => {

        const deleteButton =
            event.target.closest(".delete-memory-button");

        if (!deleteButton) return;

        const card = deleteButton.closest("[data-uploaded-photo]");

        if (!card) return;

        const confirmed = confirm(
            "Are you sure you want to delete this memory?"
        );

        if (!confirmed) return;

        const { data: sessionData } =
            await window.supabaseClient.auth.getSession();

        if (!sessionData.session) {

            alert("Please sign in through Letterz first.");
            return;
        }

        const uploaderId = sessionData.session.user.id;

        const allowedAccount = LETTER_ACCOUNTS.some(
            person => person.id === uploaderId
        );

        if (!allowedAccount) {

            alert("This account cannot delete memories.");
            return;
        }

        deleteButton.disabled = true;
        deleteButton.textContent = "Deleting...";

        const { error } = await window.supabaseClient
            .storage
            .from(PHOTO_BUCKET)
            .remove([card.dataset.filePath]);

        if (error) {

            alert("Couldn't delete photo: " + error.message);

            deleteButton.disabled = false;
            deleteButton.textContent = "Delete photo 🗑️";

            return;
        }

        card.remove();

        photoUploadMessage.textContent =
            "Memory deleted successfully. 💗";

    });


// ==========================================
// LOAD PHOTOS WHEN MEMORIEZ OPENS
// ==========================================

const originalShowPageForPhotos = showPage;

showPage = function(pageName) {

    originalShowPageForPhotos(pageName);

    if (pageName === "memories") {
        loadUploadedPhotos();
    }

};


// ==========================================
// LIGHTBOX FOR UPLOADED PHOTOS
// ==========================================

document.querySelector(".photo-grid")
    ?.addEventListener("click", event => {

        const image = event.target.closest(
            "[data-uploaded-photo] img"
        );

        if (!image) return;

        const lightbox =
            document.getElementById("photoLightbox");

        const lightboxImg =
            document.getElementById("lightboxImage");

        const lightboxCaption =
            document.getElementById("lightboxCaption");

        if (!lightbox || !lightboxImg) return;

        lightboxImg.src = image.src;

        lightboxCaption.textContent = image.alt;

        lightbox.classList.add("active");

        document.body.style.overflow = "hidden";

    });
    // ==========================================
// DELETE ORIGINAL SCRAPBOOK PHOTOS
// ==========================================

document.querySelectorAll(".photo-card:not([data-uploaded-photo])")
    .forEach(card => {

        if (card.querySelector(".delete-memory-button")) return;

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-memory-button";
        deleteButton.textContent = "Remove photo 🗑️";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", () => {

            const confirmed = confirm(
                "Remove this photo from the scrapbook?"
            );

            if (!confirmed) return;

            card.remove();

        });

        card.appendChild(deleteButton);

    });
    function toggleMusic() {
    document.getElementById("musicDropdown")
        .classList.toggle("hidden");
}
// ==========================================
// ART GALLERY SETUP 🎨
// ==========================================

const ARTWORK_TABLE = "artworks";
const ARTWORK_BUCKET = "memories";

const artUploadInput =
    document.getElementById("artUploadInput");

const artUploadMessage =
    document.getElementById("artUploadMessage");

const artGalleryGrid =
    document.getElementById("artGalleryGrid");


// ==========================================
// CHECK ART GALLERY ACCESS
// ==========================================

async function checkArtGalleryAccess() {

    const { data, error } =
        await window.supabaseClient.auth.getSession();

    if (error) {
        console.error("Session error:", error.message);
        return false;
    }

    currentUser = data.session?.user || null;
    currentUserId = currentUser?.id || null;

    const allowedAccount = LETTER_ACCOUNTS.some(
        person => person.id === currentUserId
    );

    const uploadButton =
        document.querySelector('label[for="artUploadInput"]');

    if (uploadButton) {
        uploadButton.hidden = !allowedAccount;
    }

    if (!currentUser) {
        artUploadMessage.textContent =
            "Sign in through Letterz to upload artwork 💌";
    } else if (!allowedAccount) {
        artUploadMessage.textContent =
            "This account cannot manage the gallery.";
    } else {
        artUploadMessage.textContent =
            "Your little gallery is ready for masterpieces! 💗";
    }

    return allowedAccount;
}


// ==========================================
// LOAD ARTWORKS FROM SUPABASE
// ==========================================

async function loadArtGallery() {

    if (!artGalleryGrid) return;

    artGalleryGrid.innerHTML = "";

    artUploadMessage.textContent = "Loading our gallery... 🎨";

    const canManage = await checkArtGalleryAccess();

    const { data, error } = await window.supabaseClient
        .from(ARTWORK_TABLE)
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        artUploadMessage.textContent =
            "Couldn't load the gallery: " + error.message;
        return;
    }

    if (!data || data.length === 0) {
        artUploadMessage.textContent =
            "No masterpieces here yet. Time to add the first one! ✨";
        return;
    }

    artUploadMessage.textContent =
        "Every masterpiece deserves a place here 💗";

    data.forEach(artwork => {

        const { data: publicData } =
            window.supabaseClient
                .storage
                .from(ARTWORK_BUCKET)
                .getPublicUrl(artwork.storage_path);

        const card = document.createElement("div");
        card.className = "art-card";

        const image = document.createElement("img");
        image.src = publicData.publicUrl;
        image.alt = artwork.title;
        image.loading = "lazy";
        image.style.cursor = "zoom-in";

image.addEventListener("click", () => {
    openArtLightbox(artwork, publicData.publicUrl);
});

        const details = document.createElement("div");
        details.className = "art-details";

        const title = document.createElement("h3");
        title.textContent = artwork.title;

        const description = document.createElement("p");
        description.textContent = artwork.description || "";

        const date = document.createElement("small");
        date.textContent =
            new Date(artwork.created_at).toLocaleDateString();

       details.appendChild(title);
details.appendChild(description);
details.appendChild(date);

if (canManage) {
    const deleteButton = document.createElement("button");

    deleteButton.textContent = "🗑️ Delete Artwork";
    deleteButton.className = "art-delete-button";

    deleteButton.onclick = async () => {
        if (!confirm(`Delete "${artwork.title}" permanently?`)) {
            return;
        }

        deleteButton.disabled = true;
        deleteButton.textContent = "Deleting...";

        const { error: storageError } = await window.supabaseClient
            .storage
            .from(ARTWORK_BUCKET)
            .remove([artwork.storage_path]);

        if (storageError) {
            alert("Couldn't delete the image: " + storageError.message);
            deleteButton.disabled = false;
            deleteButton.textContent = "🗑️ Delete Artwork";
            return;
        }

        const { error: databaseError } = await window.supabaseClient
            .from(ARTWORK_TABLE)
            .delete()
            .eq("id", artwork.id);

        if (databaseError) {
            alert("Image deleted, but the artwork record couldn't be removed: " + databaseError.message);
            return;
        }

        loadArtGallery();
    };

    details.appendChild(deleteButton);
}

        card.appendChild(image);
        card.appendChild(details);

        artGalleryGrid.appendChild(card);
    });
}


// ==========================================
// LOAD GALLERY WHEN ITS PAGE OPENS
// ==========================================

const previousShowPageForArt = showPage;

showPage = function(pageName) {

    previousShowPageForArt(pageName);

    if (pageName === "art") {
        loadArtGallery();
    }

};

// ==========================================
// ARTWORK UPLOAD FUNCTION 🎨
// ==========================================

artUploadInput.addEventListener("change", async () => {

    const files = Array.from(artUploadInput.files);

    if (!files.length) return;

    const allowed = await checkArtGalleryAccess();

    if (!allowed) {
        alert("Please sign in with an authorised Letterz account!");
        artUploadInput.value = "";
        return;
    }

    for (const file of files) {

        if (!file.type.startsWith("image/")) {
            alert("Please select an image file!");
            continue;
        }

        const title = prompt("Give your masterpiece a title:");

        if (!title || !title.trim()) continue;

        const description =
            prompt("Add a little description (optional):") || "";

        artUploadMessage.textContent =
            `Uploading "${title}"... 🎨`;

        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");

        const storagePath =
            `artworks/${crypto.randomUUID()}-${safeName}`;

        // Upload image
        const { error: uploadError } = await window.supabaseClient
            .storage
            .from(ARTWORK_BUCKET)
            .upload(storagePath, file, {
                contentType: file.type,
                upsert: false
            });

        if (uploadError) {
            alert("Upload failed: " + uploadError.message);
            continue;
        }

        // Save artwork details
        const { error: insertError } = await window.supabaseClient
            .from(ARTWORK_TABLE)
            .insert({
                title: title.trim(),
                description: description.trim(),
                storage_path: storagePath,
                user_id: currentUserId
            });

        if (insertError) {

            await window.supabaseClient
                .storage
                .from(ARTWORK_BUCKET)
                .remove([storagePath]);

            alert("Couldn't save artwork: " + insertError.message);
            continue;
        }
    }

    artUploadInput.value = "";
    await loadArtGallery();

});
// ==========================================
// ARTWORK LIGHTBOX
// ==========================================

const artLightbox = document.getElementById("artLightbox");
const lightboxArtImage = document.getElementById("lightboxArtImage");
const lightboxArtTitle = document.getElementById("lightboxArtTitle");
const lightboxArtDescription = document.getElementById("lightboxArtDescription");
const lightboxArtDate = document.getElementById("lightboxArtDate");
const closeArtLightbox = document.getElementById("closeArtLightbox");

// Open artwork when clicked
function openArtLightbox(artwork, imageUrl) {
    lightboxArtImage.src = imageUrl;
    lightboxArtTitle.textContent = artwork.title;
    lightboxArtDescription.textContent = artwork.description || "";
    lightboxArtDate.textContent = new Date(artwork.created_at).toLocaleDateString();

    artLightbox.classList.remove("hidden");
}

// Close artwork
function hideArtLightbox() {
    artLightbox.classList.add("hidden");
    lightboxArtImage.src = "";
}

closeArtLightbox.addEventListener("click", hideArtLightbox);

artLightbox.addEventListener("click", function(event) {
    if (event.target === artLightbox) {
        hideArtLightbox();
    }
});

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        hideArtLightbox();
    }
});