import { lessonRoute } from "@/components/courses/lesson-route";

const route = lessonRoute("nl");
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
