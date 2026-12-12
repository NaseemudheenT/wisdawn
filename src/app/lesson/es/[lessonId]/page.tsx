import { lessonRoute } from "@/components/courses/lesson-route";

const route = lessonRoute("es");
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
