import Supermarket from './components/Supermarket.vue'
import LittleWorlds from './components/LittleWorlds.vue'
import StarAlphabet from './components/StarAlphabet.vue'
import SpaceJourney from './components/SpaceJourney.vue'
import MathPlanet from "./components/MathPlanet.vue";
import RobotAlphabet from "./components/RobotAlphabet.vue";
import HanziGarden from "./components/HanziGarden.vue";
import TypingArcade from "./components/TypingArcade.vue";
import KidsPark from "./components/KidsPark.vue";
import RustRunner from "./components/RustRunner.vue";
export default ({ Vue }) => {
  Vue.component('Supermarket', Supermarket)
  Vue.component('LittleWorlds', LittleWorlds)
  Vue.component('StarAlphabet', StarAlphabet)
  Vue.component('SpaceJourney', SpaceJourney)
  Vue.component("MathPlanet", MathPlanet);
  Vue.component("RobotAlphabet", RobotAlphabet);
  Vue.component("HanziGarden", HanziGarden);
  Vue.component("TypingArcade", TypingArcade);
  Vue.component("KidsPark", KidsPark);
  Vue.component("RustRunner", RustRunner);
};
