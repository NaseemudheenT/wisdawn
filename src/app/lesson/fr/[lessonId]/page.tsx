import { lessonRoute } from "@/components/courses/lesson-route";

const route = lessonRoute("fr");
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
