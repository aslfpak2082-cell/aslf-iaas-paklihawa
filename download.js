const db = firebase.firestore();
const downloadList = document.getElementById("dynamicDownloadList");


function createDocumentCard(data) {
    const card = document.createElement("div");
    card.className = "dynamic-document-card";

    const title = document.createElement("h3");
    title.textContent = data.title || "Untitled Document";

    const details = document.createElement("p");
    details.className = "document-details";

    let info = data.category || "Other Documents";

    if (data.semester) {
        info += " | " + data.semester;
    }

    if (data.subject) {
        info += " | " + data.subject;
    }

    details.textContent = info;

    const actions = document.createElement("div");
    actions.className = "document-actions";

    const fileUrl = data.fileUrl;

    // View button
    const viewLink = document.createElement("a");
    viewLink.href = fileUrl;
    viewLink.target = "_blank";
    viewLink.rel = "noopener noreferrer";
    viewLink.textContent = "View PDF";
    viewLink.className = "view-pdf-btn";

    // Download button
    const downloadLink = document.createElement("a");

    // Cloudinary URL मा attachment flag थप्ने
    let downloadUrl = fileUrl;

    if (fileUrl && fileUrl.includes("res.cloudinary.com") &&
        fileUrl.includes("/upload/")) {
        downloadUrl = fileUrl.replace(
            "/upload/",
            "/upload/fl_attachment/"
        );
    }

    downloadLink.href = downloadUrl;
    downloadLink.setAttribute("download", "");
    downloadLink.textContent = "Download";
    downloadLink.className = "download-pdf-btn";

    actions.append(viewLink, downloadLink);
    card.append(title, details, actions);

    return card;
}

   

function createSectionHeading(text) {
    const heading = document.createElement("h2");
    heading.className = "dynamic-category-heading";
    heading.textContent = text;
    return heading;
}

function loadPublicDocuments() {
    if (!downloadList) return;

    db.collection("documents")
        .orderBy("createdAt", "desc")
        .get()
        .then(snapshot => {
            downloadList.replaceChildren();

            if (snapshot.empty) {
                downloadList.textContent =
                    "No additional documents available yet.";
                return;
            }

            const documents = [];

            snapshot.forEach(doc => {
                const data = doc.data();

                if (data.title && data.fileUrl) {
                    documents.push(data);
                }
            });

            if (documents.length === 0) {
                downloadList.textContent =
                    "No documents available yet.";
                return;
            }

            // Group documents by category
            const categories = {};

            documents.forEach(data => {
                const category = data.category || "Other Documents";

                if (!categories[category]) {
                    categories[category] = [];
                }

                categories[category].push(data);
            });

            // Notes: group by semester
            if (categories["Notes"]) {
                const notesSection = document.createElement("section");
                notesSection.className = "dynamic-category-section";

                notesSection.append(
                    createSectionHeading("Notes")
                );

                const semesters = {};

                categories["Notes"].forEach(data => {
                    const semester = data.semester || "Other Notes";

                    if (!semesters[semester]) {
                        semesters[semester] = [];
                    }

                    semesters[semester].push(data);
                });

                const semesterOrder = [
                    "First Semester",
                    "Second Semester",
                    "Third Semester",
                    "Fourth Semester",
                    "Fifth Semester",
                    "Sixth Semester",
                    "Seventh Semester",
                    "Eighth Semester",
                    "Other Notes"
                ];

                semesterOrder.forEach(semester => {
                    if (!semesters[semester]) return;

                    const semesterHeading =
                        document.createElement("h3");

                    semesterHeading.className =
                        "dynamic-semester-heading";

                    semesterHeading.textContent = semester;

                    const grid = document.createElement("div");
                    grid.className = "dynamic-document-grid";

                    semesters[semester].forEach(data => {
                        grid.appendChild(createDocumentCard(data));
                    });

                    notesSection.append(semesterHeading, grid);
                });

                downloadList.appendChild(notesSection);
            }

            // Other categories
            const otherCategories = [
                "Syllabus",
                "Question Papers",
                "Practical Reports",
                "Other Documents"
            ];

            otherCategories.forEach(category => {
                if (!categories[category]) return;

                const section = document.createElement("section");
                section.className = "dynamic-category-section";

                section.appendChild(
                    createSectionHeading(category)
                );

                const grid = document.createElement("div");
                grid.className = "dynamic-document-grid";

                categories[category].forEach(data => {
                    grid.appendChild(createDocumentCard(data));
                });

                section.appendChild(grid);
                downloadList.appendChild(section);
            });

            // Display any unexpected category values too
            Object.keys(categories).forEach(category => {
                if (
                    category === "Notes" ||
                    otherCategories.includes(category)
                ) {
                    return;
                }

                const section = document.createElement("section");
                section.className = "dynamic-category-section";

                section.appendChild(
                    createSectionHeading(category)
                );

                const grid = document.createElement("div");
                grid.className = "dynamic-document-grid";

                categories[category].forEach(data => {
                    grid.appendChild(createDocumentCard(data));
                });

                section.appendChild(grid);
                downloadList.appendChild(section);
            });
        })
        .catch(error => {
            console.error("Document loading error:", error);

            downloadList.textContent =
                "Unable to load documents. Please try again later.";
        });
}

// Load documents when the page opens
loadPublicDocuments();
