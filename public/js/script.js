console.log("SCRIPT START");

window.addEventListener("load", () => {

    console.log("WINDOW LOADED");

    const contactForm = document.getElementById("contactForm");
    const submitBtn = document.getElementById("submitBtn");

    console.log("FORM =", contactForm);

    if (!contactForm) {
        console.log("Contact Form Not Found");
        return;
    }

    console.log("FORM FOUND");

    contactForm.addEventListener("submit", async function (e) {

        e.preventDefault();

        console.log("FORM SUBMITTED");

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const message = document.getElementById("message").value.trim();

        if (!name || !email || !message) {

            Swal.fire({
                icon: "warning",
                title: "Missing Fields",
                text: "Please fill all fields."
            });

            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {

            Swal.fire({
                icon: "error",
                title: "Invalid Email",
                text: "Please enter a valid email."
            });

            return;
        }

        submitBtn.disabled = true;
        submitBtn.innerHTML = "Sending...";

        try {

            console.log("Before Fetch");

            const response = await fetch("http://localhost:3000/api/contact", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name,
                    email,
                    message
                })

            });

            console.log("Status:", response.status);

            const data = await response.json();

            console.log("Response:", data);

            if (data.success) {

                Swal.fire({
                    icon: "success",
                    title: "Success",
                    text: data.message
                });

                contactForm.reset();

            } else {

                Swal.fire({
                    icon: "error",
                    title: "Error",
                    text: data.message
                });

            }

        } catch (error) {

            console.error(error);

            Swal.fire({
                icon: "error",
                title: "Server Error",
                text: "Please try again later."
            });

        }

        submitBtn.disabled = false;
        submitBtn.innerHTML = "Send Message";

    });

});