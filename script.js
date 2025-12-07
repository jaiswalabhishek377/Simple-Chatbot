
 const inputchat= document.querySelector("#chat-input");
 const sendButton= document.querySelector("#send-btn");
const chatContainer = document.querySelector(".chat-container");
const themebutton = document.querySelector("#theme-btn");
const deletesentchat = document.querySelector("#delete-btn")

 let usertext=null;
const initialHeight= inputchat.scrollHeight;
 const loadDatafromlocalstorage= ()=>{
    const themecolor= localStorage.getItem("theme-color");
    document.body.classList.toggle("light-mode",themecolor ==="light_mode");
    localStorage.setItem("theme-color",themebutton.innerText);
    themebutton.innerText= document.body.classList.contains("light-mode") ? "dark_mode" : "light_mode";

    const defaulttext = `<div class="default-text">
                            <h1> Gemini Clone</h1>
                            <p> Start a conversation and explore the power of AI.<br>Your chat history will be displayed here</p>
                        </div>`



chatContainer.innerHTML = localStorage.getItem("all-chats") || defaulttext;
chatContainer.scrollTo(0,chatContainer.scrollHeight);
 }
  loadDatafromlocalstorage();

 const createElement =(html, className) =>{
    //create new div and apply chat specified class and set html content of the div
    const chatDiv = document.createElement("div");
    chatDiv.classList.add("chat",className);
    chatDiv.innerHTML= html;
    return chatDiv;
 }

const  API_KEY ="YOUR_API_KEY";
console.log("KEY IS ",API_KEY);
 getchatresponse= async(incomingchatdiv)=> {
    const API_URL =`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`;
    const pElement = document.createElement("p");
    const requestOptions = {
        method: "POST",
        headers : {
            "Content-Type": "application/json",
        },
       body: JSON.stringify({
            // 3. The body structure is different. It uses 'contents' -> 'parts'
            contents: [{ 
                parts: [{ text: usertext }] 
            }]
        })
    }
    try {
        const response= await (await fetch(API_URL,requestOptions)).json();
        const apiresponsetext= response.candidates[0].content.parts[0].text;
        //pElement.textContent = apiresponsetext;
        // NEW WAY (Fixes the issue)
pElement.innerHTML = marked.parse(apiresponsetext);
    } catch (error) {
        pElement.classList.add("error");
        pElement.textContent ="Oops Something Went Wrong!, Please try again";
    }
    incomingchatdiv.querySelector(".typing-animation").remove();
    incomingchatdiv.querySelector(".chat-details").appendChild(pElement);
    chatContainer.scrollTo(0,chatContainer.scrollHeight);
     localStorage.setItem("all-chats",chatContainer.innerHTML);
 }


// copy the text content from response
 const copyResponse = (copyBtn)=>{
    const responsetextele = copyBtn.parentElement.querySelector("p");
    navigator.clipboard.writeText(responsetextele.textContent);
    copyBtn.textContent= "done";
    setTimeout(()=> copyBtn.textContent="content_copy",1000);
 }
 const showtypinganimation = ()=>{
     const html = ` <div class="chat-content">
                <div class="chat-details">
                    <img src="chatbot.jpg" alt="chatbot-image">
                    <div id="loading" class="typing-animation">
                        <div class="typing-dot" style="--delay: 0.2s"></div>
                        <div class="typing-dot" style="--delay: 0.3s"></div>
                        <div class="typing-dot" style="--delay: 0.4s"></div>
                    </div>
                </div>
                <span onclick="copyResponse(this)" class="material-symbols-rounded">content_copy</span>
            </div>`;
// create an outgoing chat div with user's message and append it to chat container
const incomingchatdiv = createElement(html, "incoming");
chatContainer.appendChild(incomingchatdiv);
chatContainer.scrollTo(0,chatContainer.scrollHeight);
getchatresponse(incomingchatdiv);
}

const handleoutgoingchat = ()=>{
    usertext = inputchat.value.trim();
    inputchat.value = ""; // once message sent make the textarea blank and set height to initial ht
    //  if(!usertext) return;
    // inputchat.style.height= `${initialHeight}px`;
    const html = ` <div class="chat-content">
                <div class="chat-details">
                    <img src="user.jpg" alt="user-image">
                    <p>${usertext}</p>
                </div>
            </div>`;
// create an outgoing chat div with user's message and append it to chat container
const outgoingchatdiv = createElement(html, "outgoing");
// outgoingchatdiv.querySelector("p").textContent= usertext;

document.querySelector(".default-text")?.remove();
chatContainer.appendChild(outgoingchatdiv);
//automatically scroll to bottom if so much chat
chatContainer.scrollTo(0,chatContainer.scrollHeight);
setTimeout(showtypinganimation,500);
}
themebutton.addEventListener("click",()=>{
    // toggle body theme
    document.body.classList.toggle("light-mode");
    localStorage.setItem("theme-color",themebutton.innerText);
    themebutton.innerText= document.body.classList.contains("light-mode") ? "dark_mode" : "light_mode";
});
deletesentchat.addEventListener("click",()=>{
    if(confirm("Are you sure you want to delete all the chats?")){
        localStorage.removeItem("all-chats");
        loadDatafromlocalstorage();
    }
});

// const initialHeight= inputchat.scrollHeight;
inputchat.addEventListener("input",()=>{
    inputchat.style.height= `${initialHeight}px`;
    inputchat.style.height= `${inputchat.scrollHeight}px`;
});

inputchat.addEventListener("keydown",(e)=>{
    //if enter key is pressed without shift and the window width is larger than
    // 800 pixels, handle the outgoing chat
    if(e.key==="Enter" && !e.shiftKey && window.innerWidth > 800){
        e.preventDefault();
        handleoutgoingchat();
    }
});

sendButton.addEventListener("click", handleoutgoingchat);