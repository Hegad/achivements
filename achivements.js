/* 
Achivement-script by Hegad
feel free to use, modify and share with credit :) (MIT license)

How to implement:
1. add this script and the css to your page
2. adapt the "achivements" list to the achivements you want to implement on your site
3. script adds all elements it needs to you page do display notifications and achivement list
4. unlock achivements by calling "unlockAchivement(achivementID)"

!!!!!
If you want to unlock an achivement on entering a page, make sure to call "unlockAchivement" after "achivementsInitialized" was called. I.E:
achivementsInitialized = () => {
    unlockAchivement(5);
}
This will make sure the banner container is set up and the visitor gets a notification!
!!!!!

To lock all achivements call lockAllAchivements()

*/

class Achivement {
    Id = "";
    Name = "";
    Description = "";
    Unlocked = false;
    Image = "";

    constructor(id, name, desc, image, unlocked = false) {
        this.Id = id;
        this.Name = name;
        this.Description = desc;
        this.Image = image;
        this.Unlocked = unlocked;
    }
}

/* 
Change these variables to fit your website
*/
const bannerContainerId = "achivement-banner-container";
const bannerDuration = 5; //how many seconds an unlock-banner is shown
const achivements = [
    new Achivement(1, "Excample", "this is an example achivement", "./assets/img/duck.png")
];
const achivementListContainerId = "achivements-list"; //ID of HTML-Element for an overview of all achivements
const achivementLockedIcon = "./assets/img/achivements/hidden.png"; //this will be the picture of a locked achivement
const achivementLockedTitle = "You haven't found this, jet"; //this will be the name of a locked achivement
const cookieName = "unlockedAchivements";
const cookieExpiresInDays = 30;

//listen to this event to know when the banner is set up and the cookie is read
let achivementsInitialized = function () { }

//IDs of unlocked achivements. This will be saved as a cookie
let unlockedAchivementIds = [];

//call this to unlock an achivement
unlockAchivement = function (achivementId) {
    if (!unlockedAchivementIds.find(x => x == achivementId)) {
        unlockedAchivementIds.push(achivementId);
        saveUnlockedAchivements();

        const foundAchivement = achivements.find(x => x.Id == achivementId);
        displayAchivementBanner(foundAchivement);
    }
}

//call this to render a list of all available achivements on your achivements page. 
//Needs to be called after achivementsInitialized!
renderAchivementList = function () {
    if (achivements) {
        const achivementListContainerElement = document.getElementById(achivementListContainerId);

        achivements.forEach(element => {
            createAchivementElement(achivementListContainerElement, element);
        });
    } else {
        console.error("Achivements not loaded");
    }
}

//creates a single achivement element to be displayed in the achivements list.
//will show achivement data if unlocked and placeholders if locked
createAchivementElement = function (listContainerElement, achivement) {
    /*
        Expected result:
        <div class="achivement">
            <img src="./assets/img/duck.png">
            <span class="title">Quack</span>
            <span class="description">You squeezed the duck</span>
        </div>               
    */

    var achivementContainer = document.createElement("div");
    achivementContainer.classList.add("achivement");
    var image = document.createElement("img");
    var title = document.createElement("span");
    title.classList.add("title");
    var desc = document.createElement("span");
    desc.classList.add("description");

    if (achivement.Unlocked) {
        achivementContainer.classList.add("unlocked");
        image.src = achivement.Image;
        title.textContent = achivement.Name;
        desc.textContent = achivement.Description;
    } else {
        image.src = achivementLockedIcon;
        title.textContent = "?";
        desc.textContent = achivementLockedTitle;
    }

    achivementContainer.appendChild(image);
    achivementContainer.appendChild(title);
    achivementContainer.appendChild(desc);
    listContainerElement.appendChild(achivementContainer);
}

//write list of unlocked achivement IDs as a cookie
saveUnlockedAchivements = function () {
    const achivementString = unlockedAchivementIds.join(",");
    const d = new Date();
    d.setTime(d.getTime() + (cookieExpiresInDays * 24 * 60 * 60 * 1000));
    let expires = "expires=" + d.toUTCString();
    document.cookie = cookieName + "=" + achivementString + ";" + expires + ";path=/";
}

//adds a banner to the banner container
displayAchivementBanner = function (achivement) {
    var bannerContainer = document.getElementById(bannerContainerId);
    var achivementBanner = document.createElement("div");
    achivementBanner.classList.add("achivement");
    achivementBanner.classList.add("banner");
    var image = document.createElement("img");
    var title = document.createElement("span");
    title.classList.add("title");
    var desc = document.createElement("span");
    desc.classList.add("description");

    achivementBanner.classList.add("unlocked");
    image.src = achivement.Image;
    title.textContent = achivement.Name;
    desc.textContent = achivement.Description;

    achivementBanner.appendChild(image);
    achivementBanner.appendChild(title);
    achivementBanner.appendChild(desc);
    bannerContainer.appendChild(achivementBanner);

    setTimeout(() => {
        bannerContainer.removeChild(achivementBanner);
    }, 5 * 1000);
}

//sets up the container for achivement banners
createBannerContainer = function () {
    var container = document.createElement("div");
    container.id = bannerContainerId;
    document.body.appendChild(container);
}

//reads unlocked IDs from cookie and sets unlocked on the achivements
loadUnlockedAchivements = function () {
    const storageData = getCookie();

    if (storageData && storageData != "") {
        unlockedAchivementIds = storageData.split(",");

        unlockedAchivementIds.forEach(uAId => {
            const foundAch = achivements.find(a => a.Id == uAId);

            if (foundAch) {
                foundAch.Unlocked = true;
            }
        });
    }
}
function getCookie() {
    let name = cookieName + "=";
    let decodedCookie = decodeURIComponent(document.cookie);
    let ca = decodedCookie.split(';');
    for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) == ' ') {
            c = c.substring(1);
        }
        if (c.indexOf(name) == 0) {
            return c.substring(name.length, c.length);
        }
    }
    return "";
}

//call this to reset unlocked achivements
function lockAllAchivements() {
    unlockedAchivementIds = [];
    saveUnlockedAchivements();
    displayAchivementBanner(new Achivement(0, "Restart", "Locked all your achivements", "./assets/img/achivements/reset.png"));
}

//sets up achivement script and calls achivementsInitialized when done
window.onload = () => {
    createBannerContainer();
    loadUnlockedAchivements();
    achivementsInitialized();
};